import { BaseRepository } from "./BaseRepository.js";
import { hashPassword, comparePassword } from "../utils/password.js";

class User extends BaseRepository {
    constructor() {
        super("users");
    }

    /**
     * Create a new user with hashed password
     */
    async createUser(userData) {
        const { password, ...rest } = userData;
        const password_hash = await hashPassword(password);
        return await this.create({ ...rest, password_hash });
    }

    /**
     * Find user by email
     */
    async findByEmail(email) {
        return await this.findOne({ email });
    }

    /**
     * Find user by username
     */
    async findByUsername(username) {
        return await this.findOne({ username });
    }

    /**
     * Verify user password
     */
    async verifyPassword(user, password) {
        return await comparePassword(password, user.password_hash);
    }

    /**
     * Get user without password hash
     */
    sanitizeUser(user) {
        if (!user) return null;
        const { password_hash, ...sanitized } = user;
        return sanitized;
    }

    /**
     * Search users by username, display_name, or email
     */
    async searchUsers(searchTerm, options = {}) {
        const { limit, offset, orderBy } = options;
        const searchPattern = `%${searchTerm}%`;

        let query = this.db(this.tableName)
            .where((builder) => {
                builder
                    .where('username', 'LIKE', searchPattern)
                    .orWhere('display_name', 'LIKE', searchPattern)
                    .orWhere('email', 'LIKE', searchPattern);
            });

        if (orderBy && Array.isArray(orderBy)) {
            orderBy.forEach(({ column, order = 'asc' }) => {
                query = query.orderBy(column, order);
            });
        }

        if (limit) query = query.limit(limit);
        if (offset) query = query.offset(offset);

        return await query;
    }

    /**
     * Count users matching search term
     */
    async countSearchResults(searchTerm) {
        const searchPattern = `%${searchTerm}%`;
        const [{ count }] = await this.db(this.tableName)
            .where((builder) => {
                builder
                    .where('username', 'LIKE', searchPattern)
                    .orWhere('display_name', 'LIKE', searchPattern)
                    .orWhere('email', 'LIKE', searchPattern);
            })
            .count('* as count');
        return parseInt(count);
    }

    /**
     * Get user statistics
     */
    async getUserStats(userId) {
        const [gamesPlayed] = await this.db("scores")
            .where({ user_id: userId })
            .count("* as count");

        const [totalScore] = await this.db("scores")
            .where({ user_id: userId })
            .sum("score as total");

        const [achievementsCount] = await this.db("achievements")
            .where({ user_id: userId })
            .count("* as count");

        const [friendsCount] = await this.db("friendships")
            .where({ user_id: userId, status: "accepted" })
            .count("* as count");

        return {
            games_played: parseInt(gamesPlayed.count) || 0,
            total_score: parseInt(totalScore.total) || 0,
            achievements: parseInt(achievementsCount.count) || 0,
            friends: parseInt(friendsCount.count) || 0,
        };
    }
    /**
     * Get user's favorite games
     */
    async getFavoriteGames(userId) {
        const favorites = await this.db('user_favorite_games')
            .join('games', 'user_favorite_games.game_id', 'games.id')
            .where('user_favorite_games.user_id', userId)
            .select(
                'games.id',
                'games.name',
                'games.type',
                'games.category',
                'games.icon_url',
                'user_favorite_games.added_at'
            )
            .orderBy('user_favorite_games.added_at', 'desc');

        return favorites;
    }

    /**
     * Get user's current games (from view)
     */
    async getCurrentGames(userId) {
        const current = await this.db('user_current_games')
            .where('user_id', userId)
            .select('*')
            .orderBy('last_played', 'desc');

        return current;
    }

    /**
     * Get user's hidden achievement IDs
     */
    async getHiddenAchievementIds(userId) {
        const hidden = await this.db('user_hidden_achievements')
            .where('user_id', userId)
            .pluck('achievement_id');

        return hidden;
    }

    /**
     * Update user profile with validation
     */
    async updateProfile(userId, updates) {
        const allowedFields = [
            'display_name',
            'bio',
            'location',
            'phone',
            'birth_date'
        ];

        const filteredUpdates = {};
        for (const field of allowedFields) {
            if (updates[field] !== undefined) {
                filteredUpdates[field] = updates[field];
            }
        }

        if (Object.keys(filteredUpdates).length === 0) {
            throw new Error('No valid fields to update');
        }

        // Validation
        if (filteredUpdates.bio && filteredUpdates.bio.length > 500) {
            throw new Error('Bio must be 500 characters or less');
        }

        if (filteredUpdates.phone && !/^\+?[\d\s-()]+$/.test(filteredUpdates.phone)) {
            throw new Error('Invalid phone number format');
        }

        return await this.update(userId, filteredUpdates);
    }
}

export default new User();

