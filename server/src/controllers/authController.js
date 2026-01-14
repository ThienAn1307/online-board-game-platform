import User from "../models/User.js";
import { signToken } from "../utils/jwt.js";

/**
 * Register a new user
 */
export async function register(req, res, next) {
    try {
        const { email, username, password, display_name } = req.body;

        // Validation
        if (!email || !username || !password) {
            return res.status(400).json({ error: "Email, username, and password are required" });
        }

        // Check if user already exists
        const existingEmail = await User.findByEmail(email);
        if (existingEmail) {
            return res.status(409).json({ error: "Email already registered" });
        }

        const existingUsername = await User.findByUsername(username);
        if (existingUsername) {
            return res.status(409).json({ error: "Username already taken" });
        }

        // Create user
        const user = await User.createUser({
            email,
            username,
            password,
            display_name: display_name || username,
        });

        // Generate token
        const token = signToken({
            id: user.id,
            email: user.email,
            username: user.username,
            is_admin: user.is_admin,
        });

        // Return user and token
        res.status(201).json({
            message: "User registered successfully",
            token,
            user: User.sanitizeUser(user),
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
        const { username, email, password } = req.body;

        // Validation - require at least username or email
        if ((!username && !email) || !password) {
            return res.status(400).json({
                error: "Username or email, and password are required"
            });
        }

        // Find user by email or username
        let user = null;
        if (email) {
            user = await User.findByEmail(email);
        } else if (username) {
            user = await User.findByUsername(username);
        }

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Check if user is active
        if (!user.is_active) {
            return res.status(403).json({ error: "Account is deactivated" });
        }

        // Verify password
        const isValidPassword = await User.verifyPassword(user, password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Generate token
        const token = signToken({
            id: user.id,
            email: user.email,
            username: user.username,
            is_admin: user.is_admin,
        });

        res.json({
            message: "Login successful",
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
