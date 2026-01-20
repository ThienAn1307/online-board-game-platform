import User from "../models/User.js";

/**
 * Get all users (admin only)
 */
export async function getAllUsers(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const search = req.query.search;

        let users;
        let total;

        if (search && search.trim() !== '') {
            // Search users by username, display_name, or email
            users = await User.searchUsers(search.trim(), {
                limit,
                offset,
                orderBy: [{ column: "created_at", order: "desc" }]
            });
            total = await User.countSearchResults(search.trim());
        } else {
            // Get all users
            users = await User.findAll({
                limit,
                offset,
                orderBy: [{ column: "created_at", order: "desc" }]
            });
            total = await User.count();
        }

        const sanitizedUsers = users.map((user) => User.sanitizeUser(user));

        res.json({
            users: sanitizedUsers,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Public search for users (authenticated, not admin-only)
 */
export async function searchUsersPublic(req, res, next) {
    try {
        const search = req.query.search || req.query.q || "";
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        if (!search || search.trim() === "") {
            return res.json({ users: [], pagination: { page, limit, total: 0 } });
        }

        const users = await User.searchUsers(search.trim(), { limit, offset, orderBy: [{ column: "created_at", order: "desc" }] });
        const total = await User.countSearchResults(search.trim());

        const sanitizedUsers = users.map((u) => User.sanitizeUser(u));

        res.json({ users: sanitizedUsers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (err) {
        next(err);
    }
}

/**
 * Get user by ID
 */
export async function getUserById(req, res, next) {
    try {
        const { id } = req.params;
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Apply privacy filtering
        // req.user might be undefined if auth is optional, but here all routes are authenticated
        const viewerId = req.user ? req.user.id : null;

        // Dynamic import to avoid circular dependency issues if any
        const PrivacyService = (await import("../services/PrivacyService.js")).default;

        const sanitizedUser = User.sanitizeUser(user);
        const filteredUser = await PrivacyService.filterProfile(sanitizedUser, viewerId);

        res.json(filteredUser);
    } catch (error) {
        next(error);
    }
}

/**
 * Update user
 */
export async function updateUser(req, res, next) {
    try {
        const { id } = req.params;
        const updates = req.body;
        const { display_name, avatar_url, bio, location, birth_date, phone } = updates;

        // Users can only update themselves, unless they're admin
        if (req.user.id !== parseInt(id) && !req.user.is_admin) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // 1. Update basic fields (display_name, avatar_url) via standard update
        const basicUpdates = {};
        if (display_name !== undefined) basicUpdates.display_name = display_name;
        if (avatar_url !== undefined) basicUpdates.avatar_url = avatar_url;

        let updatedUser = user;

        if (Object.keys(basicUpdates).length > 0) {
            updatedUser = await User.update(id, basicUpdates);
        }

        // 2. Update profile specific fields via updateProfile (includes validation)
        const profileUpdates = {};
        if (bio !== undefined) profileUpdates.bio = bio;
        if (location !== undefined) profileUpdates.location = location;
        if (birth_date !== undefined) profileUpdates.birth_date = birth_date;
        if (phone !== undefined) profileUpdates.phone = phone;
        // display_name is also allowed in updateProfile but we handled it above. 
        // Let's passed it here too just in case deeper validation logic exists or future proofing, 
        // but User.updateProfile logic is specific. 
        // Actually User.updateProfile logic (lines 164-194) handles these fields specifically.

        if (Object.keys(profileUpdates).length > 0) {
            updatedUser = await User.updateProfile(id, profileUpdates);
        }

        res.json({
            message: "User updated successfully",
            user: User.sanitizeUser(updatedUser),
        });
    } catch (error) {
        // Handle validation errors from model
        if (error.message.includes('Bio must be') || error.message.includes('Invalid phone')) {
            return res.status(400).json({ error: error.message });
        }
        next(error);
    }
}

/**
 * Delete user (admin only)
 */
export async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;

        const deleted = await User.delete(id);

        if (!deleted) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user statistics
 */
export async function getUserStats(req, res, next) {
    try {
        const { id } = req.params;
        const stats = await User.getUserStats(id);

        res.json({ stats });
    } catch (error) {
        next(error);
    }
}

/**
 * Toggle user active status (admin only)
 */
export async function toggleUserStatus(req, res, next) {
    try {
        const { id } = req.params;
        const { is_active } = req.body;

        if (is_active === undefined) {
            return res.status(400).json({ error: "is_active is required" });
        }

        const user = await User.update(id, { is_active });

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json({
            message: `User ${is_active ? 'activated' : 'deactivated'} successfully`,
            user: User.sanitizeUser(user),
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Change user password
 */
export async function changePassword(req, res, next) {
    try {
        const { id } = req.params;
        const { old_password, new_password, confirm_password } = req.body;

        // Users can only change their own password (even admins can't change others' passwords)
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: "You can only change your own password" });
        }

        // Validate required fields
        if (!old_password || !new_password || !confirm_password) {
            return res.status(400).json({ error: "All fields are required" });
        }

        // Check password match
        if (new_password !== confirm_password) {
            return res.status(400).json({ error: "New passwords do not match" });
        }

        // Password strength validation (minimum 6 chars with special char)
        if (new_password.length < 6 || !/[!@#$%^&*(),.?":{}|<>]/.test(new_password)) {
            return res.status(400).json({
                error: "Password must be at least 6 characters and contain at least one special character"
            });
        }

        // Get user
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Verify old password
        const isValidPassword = await User.verifyPassword(user, old_password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Current password is incorrect" });
        }

        // Hash and update new password
        const { hashPassword } = await import("../utils/password.js");
        const password_hash = await hashPassword(new_password);
        await User.update(id, { password_hash });

        res.json({ message: "Password changed successfully" });
    } catch (error) {
        next(error);
    }
}

/**
 * Request email change - sends OTP to new email
 */
export async function requestEmailChange(req, res, next) {
    try {
        const { id } = req.params;
        const { new_email, password } = req.body;

        // Users can only change their own email
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: "You can only change your own email" });
        }

        // Validate required fields
        if (!new_email || !password) {
            return res.status(400).json({ error: "New email and password are required" });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(new_email)) {
            return res.status(400).json({ error: "Invalid email format" });
        }

        // Get user
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // Verify password to confirm identity
        const isValidPassword = await User.verifyPassword(user, password);
        if (!isValidPassword) {
            return res.status(401).json({ error: "Incorrect password" });
        }

        // Check if new email is already in use
        const existingUser = await User.findByEmail(new_email);
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use" });
        }

        // Generate OTP
        const { generateOTP, sendEmailChangeOTP } = await import("../utils/email.service.js");
        const VerificationToken = (await import("../models/VerificationToken.js")).default;

        const otpCode = generateOTP();

        // Delete any existing email_change tokens for this user
        await VerificationToken.deleteUserTokens(id, 'email_change');

        // Create new token with metadata containing new email
        await VerificationToken.createToken(
            id,
            otpCode,
            'email_change',
            0.25, // 15 minutes (0.25 hours)
            { new_email }
        );

        // Send OTP to new email
        await sendEmailChangeOTP(new_email, otpCode, user.display_name || user.username);

        res.json({
            message: "OTP sent to new email address. Please check your email.",
            expires_in_minutes: 15
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Verify OTP and change email
 */
export async function verifyEmailChange(req, res, next) {
    try {
        const { id } = req.params;
        const { otp_code } = req.body;

        // Users can only change their own email
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: "You can only change your own email" });
        }

        // Validate required fields
        if (!otp_code) {
            return res.status(400).json({ error: "OTP code is required" });
        }

        // Find valid token
        const VerificationToken = (await import("../models/VerificationToken.js")).default;
        const tokenRecord = await VerificationToken.findValidToken(otp_code, 'email_change');

        if (!tokenRecord) {
            return res.status(400).json({ error: "Invalid or expired OTP" });
        }

        // Verify token belongs to this user
        if (tokenRecord.user_id !== parseInt(id)) {
            return res.status(403).json({ error: "This OTP does not belong to you" });
        }

        // Get new email from metadata
        const newEmail = tokenRecord.metadata?.new_email;
        if (!newEmail) {
            return res.status(400).json({ error: "Invalid token metadata" });
        }

        // Double-check email is still available
        const existingUser = await User.findByEmail(newEmail);
        if (existingUser) {
            return res.status(400).json({ error: "Email already in use" });
        }

        // Update user email
        const updatedUser = await User.update(id, { email: newEmail });

        // Mark token as used
        await VerificationToken.markAsUsed(tokenRecord.id);

        res.json({
            message: "Email updated successfully",
            user: User.sanitizeUser(updatedUser),
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user's favorite games
 */
export async function getFavoriteGames(req, res, next) {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const favorites = await User.getFavoriteGames(id, { limit, offset });
        const totalCount = await User.getFavoriteGamesCount(id);

        res.json({
            favorites,
            pagination: {
                page,
                limit,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Add a game to favorites
 */
export async function addFavoriteGame(req, res, next) {
    try {
        const { id } = req.params;
        const { game_id } = req.body;

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        if (!game_id) {
            return res.status(400).json({ error: "Game ID is required" });
        }

        await User.addFavoriteGame(id, game_id);
        res.status(201).json({ message: "Game added to favorites" });
    } catch (error) {
        if (error.message.includes('Maximum 5')) {
            return res.status(400).json({ error: error.message });
        }
        if (error.message.includes('already in favorites')) {
            return res.status(400).json({ error: error.message });
        }
        next(error);
    }
}

/**
 * Remove a game from favorites
 */
export async function removeFavoriteGame(req, res, next) {
    try {
        const { id, gameId } = req.params;

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        await User.removeFavoriteGame(id, gameId);
        res.json({ message: "Game removed from favorites" });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user's current games
 */
export async function getCurrentGames(req, res, next) {
    try {
        const { id } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const games = await User.getCurrentGames(id, { limit, offset });
        const totalCount = await User.getCurrentGamesCount(id);

        res.json({
            games,
            pagination: {
                page,
                limit,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

