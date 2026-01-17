import knex from '../db/connection.js';

/**
 * RankingService
 * Calculate and manage user rankings with multiple filter types
 */
class RankingService {
    /**
     * Calculate rank tiers based on percentile
     */
    static getRankTier(percentile) {
        if (percentile >= 99) return 'Master';
        if (percentile >= 95) return 'Diamond';
        if (percentile >= 90) return 'Platinum';
        if (percentile >= 75) return 'Gold';
        if (percentile >= 50) return 'Silver';
        return 'Bronze';
    }

    /**
     * Get global ranking for a user
     * @param {number} userId - User ID to get ranking for
     * @param {object} options - Options for pagination (limit, offset, showLeaderboard)
     */
    static async getGlobalRanking(userId, options = {}) {
        const { limit = 10, offset = 0, showLeaderboard = true } = options;

        const user = await knex('users')
            .where('id', userId)
            .select('id', 'username', 'display_name', 'elo_rating')
            .first();

        if (!user) {
            throw new Error('User not found');
        }

        // Get user's rank
        const higherRanked = await knex('users')
            .where('elo_rating', '>', user.elo_rating)
            .count('* as count')
            .first();

        const rank = parseInt(higherRanked.count) + 1;

        // Get total users
        const totalUsers = await knex('users')
            .where('is_active', true)
            .count('* as count')
            .first();

        const total = parseInt(totalUsers.count);
        const percentile = ((total - rank) / total) * 100;

        const result = {
            user_id: userId,
            username: user.username,
            display_name: user.display_name,
            global_rank: rank,
            elo_rating: user.elo_rating,
            total_users: total,
            percentile: Math.round(percentile * 10) / 10,
            tier: this.getRankTier(percentile)
        };

        // Get leaderboard if requested
        if (showLeaderboard) {
            const leaderboard = await knex('users')
                .select('id', 'username', 'display_name', 'elo_rating')
                .where('is_active', true)
                .orderBy('elo_rating', 'desc')
                .limit(limit)
                .offset(offset);

            result.leaderboard = leaderboard.map((u, idx) => ({
                ...u,
                rank: offset + idx + 1,
                is_current_user: u.id === userId
            }));

            // Also provide nearby users (10 users around current user)
            const nearby = await knex('users')
                .select('id', 'username', 'display_name', 'elo_rating')
                .where('is_active', true)
                .orderBy('elo_rating', 'desc')
                .limit(10)
                .offset(Math.max(0, rank - 3));

            result.leaderboard_nearby = nearby.map((u, idx) => ({
                ...u,
                rank: Math.max(1, rank - 2) + idx,
                is_current_user: u.id === userId
            }));
        }

        return result;
    }

    /**
     * Get ranking for a specific game
     * @param {number} userId - User ID
     * @param {string} gameType - Game type
     * @param {object} options - Pagination options (limit, offset, showLeaderboard)
     */
    static async getRankingByGame(userId, gameType, options = {}) {
        const { limit = 10, offset = 0, showLeaderboard = true } = options;

        // Get user's game stats
        const userStats = await knex('scores')
            .where({ user_id: userId, game_type: gameType })
            .select(
                knex.raw('COUNT(*) as games_played'),
                knex.raw('AVG(score) as avg_score'),
                knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as win_rate')
            )
            .first();

        if (!userStats || userStats.games_played === '0') {
            return {
                user_id: userId,
                game_type: gameType,
                message: 'No games played for this type'
            };
        }

        // Calculate game-specific rating (simple: avg_score * win_rate)
        const gameRating = Math.round(parseFloat(userStats.avg_score) * parseFloat(userStats.win_rate || 0));

        // Get user's rank (count how many players have higher rating)
        const higherRanked = await knex('scores')
            .select('user_id')
            .where('game_type', gameType)
            .groupBy('user_id')
            .havingRaw('AVG(score) * (SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*)) > ?', [gameRating])
            .count('* as count')
            .first();

        const userRank = parseInt(higherRanked?.count || 0) + 1;

        // Get total players for this game
        const totalPlayers = await knex('scores')
            .where('game_type', gameType)
            .countDistinct('user_id as count')
            .first();

        const total = parseInt(totalPlayers.count);
        const percentile = ((total - userRank) / total) * 100;

        const result = {
            user_id: userId,
            game_type: gameType,
            game_rank: userRank,
            game_rating: gameRating,
            games_played: parseInt(userStats.games_played),
            win_rate: parseFloat(userStats.win_rate || 0),
            percentile: Math.round(percentile * 10) / 10,
            tier: this.getRankTier(percentile),
            total_players: total
        };

        // Get leaderboard if requested
        if (showLeaderboard) {
            const leaderboardData = await knex('scores')
                .select('user_id')
                .where('game_type', gameType)
                .groupBy('user_id')
                .select(
                    'user_id',
                    knex.raw('AVG(score)::int as avg_score'),
                    knex.raw('COUNT(*) as games_played'),
                    knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as win_rate')
                )
                .orderByRaw('AVG(score) * (SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*)) DESC')
                .limit(limit)
                .offset(offset);

            // Enrich with user details
            const userIds = leaderboardData.map(p => p.user_id);
            const users = await knex('users')
                .whereIn('id', userIds)
                .select('id', 'username', 'display_name');

            const userMap = Object.fromEntries(users.map(u => [u.id, u]));

            result.leaderboard = leaderboardData.map((p, idx) => ({
                rank: offset + idx + 1,
                user_id: p.user_id,
                username: userMap[p.user_id]?.username,
                display_name: userMap[p.user_id]?.display_name,
                rating: Math.round(parseFloat(p.avg_score) * parseFloat(p.win_rate || 0)),
                is_current_user: p.user_id === userId
            }));

            // Also get nearby players (7 users around current user)
            const nearbyData = await knex('scores')
                .select('user_id')
                .where('game_type', gameType)
                .groupBy('user_id')
                .select(
                    'user_id',
                    knex.raw('AVG(score)::int as avg_score'),
                    knex.raw('COUNT(*) as games_played'),
                    knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as win_rate')
                )
                .orderByRaw('AVG(score) * (SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*)) DESC')
                .limit(7)
                .offset(Math.max(0, userRank - 3));

            const nearbyUserIds = nearbyData.map(p => p.user_id);
            const nearbyUsers = await knex('users')
                .whereIn('id', nearbyUserIds)
                .select('id', 'username', 'display_name');

            const nearbyUserMap = Object.fromEntries(nearbyUsers.map(u => [u.id, u]));

            result.leaderboard_nearby = nearbyData.map((p, idx) => ({
                rank: Math.max(1, userRank - 2) + idx,
                user_id: p.user_id,
                username: nearbyUserMap[p.user_id]?.username,
                display_name: nearbyUserMap[p.user_id]?.display_name,
                rating: Math.round(parseFloat(p.avg_score) * parseFloat(p.win_rate || 0)),
                is_current_user: p.user_id === userId
            }));
        }

        return result;
    }

    /**
     * Get ranking among friends
     * @param {number} userId - User ID
     * @param {string} gameType - Optional game type filter
     * @param {object} options - Pagination options (limit, offset)
     */
    static async getRankingAmongFriends(userId, gameType = null, options = {}) {
        const { limit = 20, offset = 0 } = options;

        // Get friend IDs
        const friendships = await knex('friendships')
            .where(function () {
                this.where('user_id', userId).orWhere('friend_id', userId);
            })
            .where('status', 'accepted')
            .select('user_id', 'friend_id');

        const friendIds = friendships.map(f =>
            f.user_id === userId ? f.friend_id : f.user_id
        );

        if (friendIds.length === 0) {
            return {
                user_id: userId,
                message: 'No friends to compare with'
            };
        }

        // Include user in the comparison
        const allUserIds = [userId, ...friendIds];

        let rankings;
        if (gameType) {
            // Game-specific ranking among friends
            rankings = await knex('scores')
                .whereIn('user_id', allUserIds)
                .where('game_type', gameType)
                .groupBy('user_id')
                .select(
                    'user_id',
                    knex.raw('AVG(score)::int as avg_score'),
                    knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as win_rate')
                )
                .orderByRaw('AVG(score) DESC')
                .limit(limit)
                .offset(offset);
        } else {
            // Global ELO ranking among friends
            rankings = await knex('users')
                .whereIn('id', allUserIds)
                .select('id as user_id', 'elo_rating')
                .orderBy('elo_rating', 'desc')
                .limit(limit)
                .offset(offset);
        }

        // Get user's rank (need to query without pagination)
        let allRankings;
        if (gameType) {
            allRankings = await knex('scores')
                .whereIn('user_id', allUserIds)
                .where('game_type', gameType)
                .groupBy('user_id')
                .select('user_id')
                .orderByRaw('AVG(score) DESC');
        } else {
            allRankings = await knex('users')
                .whereIn('id', allUserIds)
                .select('id as user_id')
                .orderBy('elo_rating', 'desc');
        }

        const userRank = allRankings.findIndex(r => r.user_id === userId) + 1;

        // Enrich with user details
        const users = await knex('users')
            .whereIn('id', allUserIds)
            .select('id', 'username', 'display_name', 'elo_rating');

        const userMap = Object.fromEntries(users.map(u => [u.id, u]));

        return {
            user_id: userId,
            ranking_type: 'friends',
            game_type: gameType,
            rank_among_friends: userRank,
            total_friends: friendIds.length,
            friend_leaderboard: rankings.map((r, idx) => ({
                rank: offset + idx + 1,
                user_id: r.user_id,
                username: userMap[r.user_id]?.username,
                display_name: userMap[r.user_id]?.display_name,
                elo_rating: userMap[r.user_id]?.elo_rating,
                is_current_user: r.user_id === userId,
                is_friend: r.user_id !== userId
            })),
            pagination: {
                total: allRankings.length
            }
        };
    }


    /**
     * Get personal best records for a user
     */
    static async getPersonalBest(userId) {
        // Get user info
        const user = await knex('users')
            .where('id', userId)
            .select('id', 'username', 'display_name', 'elo_rating')
            .first();

        if (!user) {
            throw new Error('User not found');
        }

        // Get best scores per game type
        const bestScoresByGame = await knex('scores')
            .where('user_id', userId)
            .select(
                'game_type',
                knex.raw('MAX(score) as best_score'),
                knex.raw('MIN(time_elapsed) as fastest_time'),
                knex.raw('COUNT(*) as games_played'),
                knex.raw('AVG(score)::int as avg_score')
            )
            .groupBy('game_type')
            .orderBy('best_score', 'desc');

        // Get game details
        const gameTypes = bestScoresByGame.map(g => g.game_type);
        const games = await knex('games')
            .whereIn('type', gameTypes)
            .select('type', 'name', 'icon_url');

        const gameMap = Object.fromEntries(games.map(g => [g.type, g]));

        // Get total stats
        const totalStats = await knex('scores')
            .where('user_id', userId)
            .select(
                knex.raw('COUNT(*) as total_games'),
                knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as overall_win_rate'),
                knex.raw('MAX(score) as highest_score_ever')
            )
            .first();

        // Get recent best performances (top 10 scores across all games)
        const recentBests = await knex('scores')
            .where('user_id', userId)
            .select('game_type', 'score', 'time_elapsed', 'moves_count', 'created_at')
            .orderBy('score', 'desc')
            .limit(10);

        // Calculate win streak (consecutive wins)
        const recentGames = await knex('scores')
            .where('user_id', userId)
            .select('score')
            .orderBy('created_at', 'desc')
            .limit(50);

        let currentStreak = 0;
        for (const game of recentGames) {
            if (game.score > 0) {
                currentStreak++;
            } else {
                break;
            }
        }

        return {
            user_id: userId,
            username: user.username,
            display_name: user.display_name,
            current_elo: user.elo_rating,
            total_games_played: parseInt(totalStats.total_games),
            overall_win_rate: parseFloat(totalStats.overall_win_rate || 0),
            highest_score_ever: totalStats.highest_score_ever,
            current_win_streak: currentStreak,
            best_by_game: bestScoresByGame.map(g => ({
                game_type: g.game_type,
                game_name: gameMap[g.game_type]?.name || g.game_type,
                icon_url: gameMap[g.game_type]?.icon_url,
                best_score: g.best_score,
                fastest_time: g.fastest_time,
                games_played: parseInt(g.games_played),
                avg_score: g.avg_score
            })),
            top_10_scores: recentBests.map(s => ({
                game_type: s.game_type,
                game_name: gameMap[s.game_type]?.name || s.game_type,
                score: s.score,
                time_elapsed: s.time_elapsed,
                moves_count: s.moves_count,
                date: s.created_at
            }))
        };
    }
}
export default RankingService;
