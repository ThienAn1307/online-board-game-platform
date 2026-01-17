import RankingService from "../services/RankingService.js";

/**
 * Get user ranking with various filters
 * Query params:
 * - type: 'global', 'game', 'friends', 'personal'
 * - gameType: 'chess', 'snake', etc. (required for type='game')
 * - page: page number (default: 1)
 * - limit: items per page (default: 20 for friends, 10 for leaderboards)
 */
export async function getUserRanking(req, res, next) {
    try {
        const userId = parseInt(req.params.id);
        const { type = 'global', gameType } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || (type === 'friends' ? 20 : 10);
        const offset = (page - 1) * limit;

        // Check privacy if needed?
        // Rank is usually public or friends? 
        // For now, assuming public or handled by service (service just reads).
        // Maybe add privacy check later if requested (Phase 9?).

        let result;
        switch (type) {
            case 'game':
                if (!gameType) {
                    return res.status(400).json({ error: "gameType is required for game ranking" });
                }
                result = await RankingService.getRankingByGame(userId, gameType, { limit, offset, showLeaderboard: true });
                break;

            case 'friends':
                result = await RankingService.getRankingAmongFriends(userId, gameType, { limit, offset });
                break;

            case 'personal':
                result = await RankingService.getPersonalBest(userId);
                break;

            case 'global':
            default:
                result = await RankingService.getGlobalRanking(userId, { limit, offset, showLeaderboard: true });
                break;
        }

        // Add pagination info to response if type is not personal
        if (type !== 'personal') {
            res.json({
                ...result,
                pagination: {
                    page,
                    limit,
                    ...(result.pagination || {})
                }
            });
        } else {
            res.json(result);
        }
    } catch (error) {
        next(error);
    }
}
