import Score from "../models/Score.js";

/**
 * Get leaderboard (all games or specific game)
 */
export async function getLeaderboard(req, res, next) {
    try {
        const { gameType } = req.params;
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;
        const includeSelf = req.query.include_self === "true" || req.query.include_self === "1";

        if (!gameType) return res.status(400).json({ error: "Game type is required" });

        const { items, total } = await Score.getLeaderboard(gameType, { limit, page });

        const result = {
            leaderboard: items,
            game_type: gameType,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };

        if (includeSelf) {
            const selfRank = await Score.getUserGlobalRank(req.user.id, gameType);
            result.self_rank = selfRank;
        }

        res.json(result);
    } catch (error) {
        next(error);
    }
}

/**
 * Get friends' scores
 */
export async function getFriendsScores(req, res, next) {
    try {
        const userId = req.user.id;
        const gameType = req.query.gameType || req.query.game_type;
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;
        const includeSelf = req.query.include_self === "true" || req.query.include_self === "1";

        if (!gameType) return res.status(400).json({ error: "Game type is required" });

        const { items, total } = await Score.getFriendsScores(userId, gameType, { limit, page });

        const result = {
            scores: items,
            game_type: gameType,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        };

        if (includeSelf) {
            const friendsRank = await Score.getFriendsRank(userId, gameType);
            result.self_rank_within_friends = friendsRank;
        }

        res.json(result);
    } catch (error) {
        next(error);
    }
}

/**
 * Submit a new score
 */
export async function submitScore(req, res, next) {
    try {
        const userId = req.user.id;
        const { game_type, score, time_elapsed, moves_count, difficulty } = req.body;

        if (!game_type || score === undefined) {
            return res.status(400).json({ error: "game_type and score are required" });
        }

        const newScore = await Score.submitScore(userId, game_type, {
            score,
            time_elapsed,
            moves_count,
            difficulty,
        });

        res.status(201).json({
            message: "Score submitted successfully",
            score: newScore,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user's scores
 */
export async function getUserScores(req, res, next) {
    try {
        const { userId } = req.params;
        const { gameType } = req.query;

        const scores = await Score.getUserScores(userId, gameType);

        // attach user info to each score for consistent UI rendering
        const user = await Score.db("users")
            .where({ id: userId })
            .select("id", "username", "display_name", "avatar_url")
            .first();

        const scoresWithUser = scores.map((s) => ({ ...s, user }));

        const result = { scores: scoresWithUser };

        if (gameType) {
            const globalRank = await Score.getUserGlobalRank(userId, gameType);
            result.global_rank = globalRank;
        }

        res.json(result);
    } catch (error) {
        next(error);
    }
}

/**
 * Get score statistics (admin)
 */
export async function getScoreStats(req, res, next) {
    try {
        const totalScores = await Score.count();

        // Get scores by game type
        const scoresByGame = await Score.db("scores")
            .select("game_type")
            .count("* as count")
            .sum("score as total_score")
            .groupBy("game_type");

        res.json({
            total_scores: totalScores,
            by_game: scoresByGame,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get match history for a user
 */
export async function getMatchHistory(req, res, next) {
    try {
        const { userId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;
        const { gameType } = req.query;

        let query = Score.db("scores")
            .select(
                "scores.id",
                "scores.game_type",
                "scores.score",
                "scores.time_elapsed",
                "scores.moves_count",
                "scores.difficulty",
                "scores.created_at",
                "users.username",
                "users.display_name",
                "users.avatar_url"
            )
            .leftJoin("users", "scores.user_id", "users.id")
            .where("scores.user_id", userId)
            .orderBy("scores.created_at", "desc")
            .limit(limit)
            .offset(offset);

        if (gameType) {
            query = query.where("scores.game_type", gameType);
        }

        const matches = await query;

        const totalQuery = Score.db("scores")
            .where("user_id", userId)
            .count("* as count");

        if (gameType) {
            totalQuery.where("game_type", gameType);
        }

        const [{ count: total }] = await totalQuery;

        res.json({
            matches,
            pagination: {
                page,
                limit,
                total: parseInt(total),
                pages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        next(error);
    }
}
