import { BaseRepository } from "./BaseRepository.js";

class Score extends BaseRepository {
    constructor() {
        super("scores");
    }

    /**
     * Submit a new score
     */
    async submitScore(userId, gameType, scoreData) {
        const payload = {
            user_id: userId,
            game_type: gameType,
            score: scoreData.score,
            time_elapsed: scoreData.time_elapsed || 0,
            moves_count: scoreData.moves_count || 0,
        };

        try {
            const hasDifficulty = await this.db.schema.hasColumn(this.tableName, "difficulty");
            if (hasDifficulty) {
                payload.difficulty = scoreData.difficulty || "medium";
            }
        } catch (e) {
            console.warn("Could not inspect scores table schema, proceeding without optional fields", e);
        }

        try {
            return await this.create(payload);
        } catch (err) {
            // If insert failed due to unknown column (e.g., difficulty doesn't exist),
            // remove optional keys and retry once.
            const pgErrorCode = err && err.code;
            const msg = (err && err.message) || "";
            if (pgErrorCode === '42703' || /column \".*\" of relation \"scores\" does not exist/i.test(msg)) {
                // Remove optional keys if present
                const retryPayload = { ...payload };
                delete retryPayload.difficulty;

                try {
                    return await this.create(retryPayload);
                } catch (retryErr) {
                    console.error("Retry insert without optional fields failed", retryErr);
                    throw retryErr;
                }
            }

            // Other errors: rethrow
            throw err;
        }
    }

    /**
     * Get leaderboard for a game type
     */
    async getLeaderboard(gameType, options = {}) {
        const limit = options.limit || 10;

        const scores = await this.db(this.tableName)
            .where({ game_type: gameType })
            .orderBy("score", "desc")
            .orderBy("created_at", "asc")
            .limit(limit);

        // Get user details
        const scoresWithUsers = await Promise.all(
            scores.map(async (score) => {
                const user = await this.db("users")
                    .where({ id: score.user_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...score,
                    user,
                };
            })
        );

        return scoresWithUsers;
    }

    /**
     * Get user's scores for a game type
     */
    async getUserScores(userId, gameType = null) {
        let query = this.db(this.tableName).where({ user_id: userId });

        if (gameType) {
            query = query.where({ game_type: gameType });
        }

        return await query.orderBy("created_at", "desc");
    }

    /**
     * Get user's best score for a game type
     */
    async getUserBestScore(userId, gameType) {
        return await this.db(this.tableName)
            .where({ user_id: userId, game_type: gameType })
            .orderBy("score", "desc")
            .first();
    }

    /**
     * Get friends' scores for leaderboard
     */
    async getFriendsScores(userId, gameType, options = {}) {
        const limit = options.limit || 10;

        // Get user's friends
        const friendIds = await this.db("friendships")
            .where({ user_id: userId, status: "accepted" })
            .orWhere({ friend_id: userId, status: "accepted" })
            .select("user_id", "friend_id");

        const friendUserIds = friendIds.map((f) =>
            f.user_id === userId ? f.friend_id : f.user_id
        );

        if (friendUserIds.length === 0) {
            return [];
        }

        const scores = await this.db(this.tableName)
            .whereIn("user_id", friendUserIds)
            .where({ game_type: gameType })
            .orderBy("score", "desc")
            .limit(limit);

        // Get user details
        const scoresWithUsers = await Promise.all(
            scores.map(async (score) => {
                const user = await this.db("users")
                    .where({ id: score.user_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...score,
                    user,
                };
            })
        );

        return scoresWithUsers;
    }
}

export default new Score();
