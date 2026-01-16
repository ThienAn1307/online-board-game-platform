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
 * Get user by ID
 */
export async function getUserById(req, res, next) {
    try {
        const { id } = req.params;
        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json(User.sanitizeUser(user));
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

        // Only allow updating certain fields
        const allowedFields = ["display_name", "avatar_url"];
        const filteredUpdates = {};

        allowedFields.forEach((field) => {
            if (updates[field] !== undefined) {
                filteredUpdates[field] = updates[field];
            }
        });

        // Users can only update themselves, unless they're admin
        if (req.user.id !== parseInt(id) && !req.user.is_admin) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        const user = await User.update(id, filteredUpdates);

        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        res.json({
            message: "User updated successfully",
            user: User.sanitizeUser(user),
        });
    } catch (error) {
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
