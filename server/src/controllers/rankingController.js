import RankingService from "../services/RankingService.js";

/**
 * Get user ranking with various filters
 * Query params:
 * - type: 'global', 'game', 'friends', 'history'
 * - gameType: 'chess', 'snake', etc. (required for type='game')
 * - period: '7d', '30d', 'all' (for type='history')
 */
export async function getUserRanking(req, res, next) {
    try {
        const userId = parseInt(req.params.id);
        const { type = 'global', gameType, period } = req.query;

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
                result = await RankingService.getRankingByGame(userId, gameType);
                break;

            case 'friends':
                result = await RankingService.getRankingAmongFriends(userId, gameType);
                break;

            case 'personal':
                result = await RankingService.getPersonalBest(userId);
                break;



            case 'global':
            default:
                result = await RankingService.getGlobalRanking(userId);
                break;
        }

        res.json(result);
    } catch (error) {
        next(error);
    }
}
