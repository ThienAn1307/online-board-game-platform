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
}

export default new User();
