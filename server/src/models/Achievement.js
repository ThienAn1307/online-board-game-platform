import { BaseRepository } from "./BaseRepository.js";

class Achievement extends BaseRepository {
    constructor() {
        super("achievements");
    }

    /**
     * Award achievement to user
     */
    async awardAchievement(userId, achievementType, gameType = null) {
        try {
            return await this.create({
                user_id: userId,
                achievement_type: achievementType,
                game_type: gameType,
            });
        } catch (error) {
            // Achievement already exists (duplicate)
            if (error.code === "23505") {
                return null;
            }
            throw error;
        }
    }

    /**
     * Get user's achievements
     */
    async getUserAchievements(userId, options = {}) {
        const { limit, offset } = options;

        return await this.findAll({
            where: { user_id: userId },
            orderBy: [{ column: "earned_at", order: "desc" }],
            limit,
            offset
        });
    }

    /**
     * Get count of user's achievements
     */
    async getUserAchievementsCount(userId) {
        return await this.count({ user_id: userId });
    }

    /**
     * Check if user has achievement
     */
    async hasAchievement(userId, achievementType, gameType = null) {
        const where = { user_id: userId, achievement_type: achievementType };
        if (gameType) {
            where.game_type = gameType;
        }

        const achievement = await this.findOne(where);
        return !!achievement;
    }

    /**
     * Check and award achievements after game completion
     */
    async checkAndAwardAchievements(userId, gameType, gameData) {
        const awarded = [];

        // Check for first win
        const hasFirstWin = await this.hasAchievement(userId, "first_win", gameType);
        if (!hasFirstWin && gameData.won) {
            const achievement = await this.awardAchievement(userId, "first_win", gameType);
            if (achievement) awarded.push(achievement);
        }

        // Check for speed demon (completed in under certain time)
        if (gameData.time_elapsed && gameData.time_elapsed < 60) {
            const hasSpeedDemon = await this.hasAchievement(userId, "speed_demon", gameType);
            if (!hasSpeedDemon) {
                const achievement = await this.awardAchievement(userId, "speed_demon", gameType);
                if (achievement) awarded.push(achievement);
            }
        }

        // Check for master (10 wins)
        const scores = await this.db("scores")
            .where({ user_id: userId, game_type: gameType })
            .count("* as count");

        if (parseInt(scores[0].count) >= 10) {
            const hasMaster = await this.hasAchievement(userId, "master", gameType);
            if (!hasMaster) {
                const achievement = await this.awardAchievement(userId, "master", gameType);
                if (achievement) awarded.push(achievement);
            }
        }

        return awarded;
    }
}

export default new Achievement();
