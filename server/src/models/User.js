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
            .where('is_active', true)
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
            .where('is_active', true)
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
    async getFavoriteGames(userId, options = {}) {
        const { limit, offset } = options;

        let query = this.db('user_favorite_games')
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

        if (limit) {
            query = query.limit(limit);
        }
        if (offset) {
            query = query.offset(offset);
        }

        return await query;
    }

    /**
     * Get count of user's favorite games
     */
    async getFavoriteGamesCount(userId) {
        const result = await this.db('user_favorite_games')
            .where('user_id', userId)
            .count('* as count')
            .first();

        return parseInt(result.count);
    }

    /**
     * Add a game to favorites
     */
    async addFavoriteGame(userId, gameId) {
        // Check if already exists
        const existing = await this.db('user_favorite_games')
            .where({ user_id: userId, game_id: gameId })
            .first();

        if (existing) {
            throw new Error('Game is already in favorites');
        }

        // Check count
        const [{ count }] = await this.db('user_favorite_games')
            .where({ user_id: userId })
            .count('* as count');

        if (parseInt(count) >= 5) {
            throw new Error('Maximum 5 favorite games allowed');
        }

        return await this.db('user_favorite_games').insert({
            user_id: userId,
            game_id: gameId
        });
    }

    /**
     * Remove a game from favorites
     */
    async removeFavoriteGame(userId, gameId) {
        return await this.db('user_favorite_games')
            .where({ user_id: userId, game_id: gameId })
            .del();
    }

    /**
     * Get user's current games (from view)
     */
    async getCurrentGames(userId, options = {}) {
        const { limit, offset } = options;

        let query = this.db('user_current_games')
            .where('user_id', userId)
            .select('*')
            .orderBy('last_played', 'desc');

        if (limit) {
            query = query.limit(limit);
        }
        if (offset) {
            query = query.offset(offset);
        }

        return await query;
    }

    /**
     * Get count of user's current games
     */
    async getCurrentGamesCount(userId) {
        const result = await this.db('user_current_games')
            .where('user_id', userId)
            .count('* as count')
            .first();

        return parseInt(result.count);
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

    /**
     * Admin: Find all users with filters, search, and pagination
     */
    async findAllWithFilters(filters = {}, options = {}) {
        const { search, is_active, is_admin } = filters;
        const { page = 1, limit = 20, sort_by = 'created_at', sort_order = 'desc' } = options;

        let query = this.db(this.tableName).select('*');

        // Apply search filter
        if (search) {
            const searchPattern = `%${search}%`;
            query = query.where((builder) => {
                builder
                    .where('username', 'LIKE', searchPattern)
                    .orWhere('display_name', 'LIKE', searchPattern)
                    .orWhere('email', 'LIKE', searchPattern);
            });
        }

        // Apply is_active filter
        if (is_active !== undefined) {
            query = query.where('is_active', is_active);
        }

        // Apply is_admin filter
        if (is_admin !== undefined) {
            query = query.where('is_admin', is_admin);
        }

        // Apply sorting
        query = query.orderBy(sort_by, sort_order);

        // Apply pagination
        const offset = (page - 1) * limit;
        query = query.limit(limit).offset(offset);

        const users = await query;
        return users.map(user => this.sanitizeUser(user));
    }

    /**
     * Admin: Count users with filters
     */
    async countWithFilters(filters = {}) {
        const { search, is_active, is_admin } = filters;

        let query = this.db(this.tableName);

        // Apply search filter
        if (search) {
            const searchPattern = `%${search}%`;
            query = query.where((builder) => {
                builder
                    .where('username', 'LIKE', searchPattern)
                    .orWhere('display_name', 'LIKE', searchPattern)
                    .orWhere('email', 'LIKE', searchPattern);
            });
        }

        // Apply is_active filter
        if (is_active !== undefined) {
            query = query.where('is_active', is_active);
        }

        // Apply is_admin filter
        if (is_admin !== undefined) {
            query = query.where('is_admin', is_admin);
        }

        const [{ count }] = await query.count('* as count');
        return parseInt(count);
    }

    /**
     * Admin: Update user (allows more fields than regular update)
     */
    async updateUserAdmin(userId, updates) {
        const allowedFields = [
            'display_name',
            'bio',
            'location',
            'phone',
            'birth_date',
            'avatar_url'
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

    /**
     * Admin: Toggle user active status
     */
    async toggleActive(userId, isActive) {
        return await this.update(userId, { is_active: isActive });
    }

    /**
     * Admin: Change user admin role
     */
    async changeRole(userId, isAdmin) {
        return await this.update(userId, { is_admin: isAdmin });
    }

    /**
     * Admin: Delete user and all related data
     */
    async deleteUser(userId) {
        // Use transaction to ensure all deletes succeed or none do
        return await this.db.transaction(async (trx) => {
            // Delete related data first (foreign key constraints)
            await trx('user_hidden_achievements').where('user_id', userId).del();
            await trx('user_favorite_games').where('user_id', userId).del();
            await trx('user_privacy_settings').where('user_id', userId).del();
            await trx('achievements').where('user_id', userId).del();
            await trx('scores').where('user_id', userId).del();
            await trx('game_states').where('user_id', userId).del();

            // Delete friendships (both sides)
            await trx('friendships').where('user_id', userId).del();
            await trx('friendships').where('friend_id', userId).del();

            // Delete messages (both sent and received)
            await trx('messages').where('sender_id', userId).del();
            await trx('messages').where('receiver_id', userId).del();

            // Delete reviews
            await trx('game_reviews').where('user_id', userId).del();

            // Finally delete the user
            await trx(this.tableName).where('id', userId).del();

            return { deleted: true, user_id: userId };
        });
    }
}


export default new User();

