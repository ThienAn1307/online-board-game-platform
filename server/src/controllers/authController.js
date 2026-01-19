import User from "../models/User.js";
import VerificationToken from "../models/VerificationToken.js";
import { signToken } from "../utils/jwt.js";
import { generateVerificationToken, sendVerificationEmail } from "../utils/email.service.js";

/**
 * Register a new user
 */
export async function register(req, res, next) {
    try {
        // Remove password_confirmation from data (already validated by middleware)
        const { password_confirmation, ...userData } = req.body;
        const { email, username, password, display_name } = userData;

        // Check if user already exists
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            return res.status(409).json({ error: "Email đã được đăng ký" });
        }

        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return res.status(409).json({ error: "Username đã được sử dụng" });
        }

        // Create user (verified_at = NULL)
        const user = await User.createUser({
            email,
            username,
            password,
            display_name: display_name || username,
        });

        // Generate verification token
        const token = generateVerificationToken();
        await VerificationToken.createToken(user.id, token, 'email_verification', 24);

        // Send verification email
        try {
            await sendVerificationEmail(user, token);
        } catch (emailError) {
            console.error('Failed to send verification email:', emailError);
            // Continue even if email fails - user can request resend
        }

        res.status(201).json({
            message: "Đăng ký thành công! Vui lòng kiểm tra email để xác thực tài khoản.",
            user: User.sanitizeUser(user),
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Verify email with token
 */
export async function verifyEmail(req, res, next) {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: "Token là bắt buộc" });
        }

        // Find valid token
        const tokenRecord = await VerificationToken.findValidToken(token, 'email_verification');

        if (!tokenRecord) {
            return res.status(400).json({
                error: "Token không hợp lệ hoặc đã hết hạn",
                message: "Vui lòng yêu cầu gửi lại email xác thực."
            });
        }

        // Update user's verified_at
        const user = await User.findById(tokenRecord.user_id);
        if (!user) {
            return res.status(404).json({ error: "User không tồn tại" });
        }

        if (user.verified_at) {
            return res.status(400).json({
                error: "Email đã được xác thực trước đó",
                message: "Bạn có thể đăng nhập ngay bây giờ."
            });
        }

        // Mark email as verified
        await User.update(user.id, { verified_at: new Date() });

        // Mark token as used
        await VerificationToken.markAsUsed(tokenRecord.id);

        // Generate JWT token for immediate login
        const jwtToken = signToken({
            id: user.id,
            email: user.email,
            username: user.username,
            is_admin: user.is_admin,
        });

        res.json({
            message: "Email đã được xác thực thành công!",
            token: jwtToken,
            user: User.sanitizeUser({ ...user, verified_at: new Date() }),
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Resend verification email
 */
export async function resendVerification(req, res, next) {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: "Email là bắt buộc" });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(404).json({ error: "Email không tồn tại trong hệ thống" });
        }

        if (user.verified_at) {
            return res.status(400).json({
                error: "Email đã được xác thực",
                message: "Bạn có thể đăng nhập ngay bây giờ."
            });
        }

        // Delete old tokens
        await VerificationToken.deleteUserTokens(user.id, 'email_verification');

        // Generate new token
        const token = generateVerificationToken();
        await VerificationToken.createToken(user.id, token, 'email_verification', 24);

        // Send email
        await sendVerificationEmail(user, token);

        res.json({
            message: "Email xác thực đã được gửi lại. Vui lòng kiểm tra hộp thư."
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Login user
 */
export async function login(req, res, next) {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                error: "Username và password là bắt buộc"
            });
        }

        // Find user by username
        const user = await User.findByUsername(username);

        if (!user) {
            return res.status(401).json({ error: "Thông tin đăng nhập không chính xác" });
        }

        // CHECK EMAIL VERIFICATION - COMMENTED OUT for immediate login
        // if (!user.verified_at) {
        //     return res.status(403).json({
        //         error: "Email chưa được xác thực",
        //         message: "Vui lòng kiểm tra email và xác thực tài khoản trước khi đăng nhập.",
        //         requiresVerification: true
        //     });
        // }

        // Check if user is active
        if (!user.is_active) {
            return res.status(403).json({ error: "Tài khoản đã bị vô hiệu hóa" });
        }

        // Verify password
        const isValidPassword = await User.verifyPassword(user, password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Thông tin đăng nhập không chính xác" });
        }

        // Generate token
        const token = signToken({
            id: user.id,
            email: user.email,
            username: user.username,
            is_admin: user.is_admin,
        });

        res.json({
            message: "Đăng nhập thành công",
            token,
            user: User.sanitizeUser(user),
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get current user info
 */
export async function me(req, res, next) {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json(User.sanitizeUser(user));
    } catch (error) {
        next(error);
    }
}

/**
 * Logout (client-side token removal, but we can track it if needed)
 */
export async function logout(req, res) {
    res.json({ message: "Logout successful" });
}

/**
 * Check if username is available (for real-time validation)
 */
export async function checkUsernameAvailability(req, res, next) {
    try {
        const { username } = req.query;

        if (!username) {
            return res.status(400).json({ error: "Username is required" });
        }

        // Validate username format
        if (username.length < 3 || username.length > 50) {
            return res.json({ available: false, reason: "Username must be 3-50 characters" });
        }

        if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
            return res.json({ available: false, reason: "Username can only contain letters, numbers, _ and -" });
        }

        // Check if exists
        const existing = await User.findByUsername(username);

        res.json({
            available: !existing,
            username: username
        });
    } catch (error) {
        next(error);
    }
}
