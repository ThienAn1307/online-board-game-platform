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
     */
    static async getGlobalRanking(userId) {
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

        // Get nearby users in leaderboard
        const nearby = await knex('users')
            .select('id', 'username', 'display_name', 'elo_rating')
            .where('is_active', true)
            .orderBy('elo_rating', 'desc')
            .limit(10)
            .offset(Math.max(0, rank - 3));

        return {
            user_id: userId,
            username: user.username,
            display_name: user.display_name,
            global_rank: rank,
            elo_rating: user.elo_rating,
            total_users: total,
            percentile: Math.round(percentile * 10) / 10,
            tier: this.getRankTier(percentile),
            leaderboard_nearby: nearby.map((u, idx) => ({
                ...u,
                rank: Math.max(1, rank - 2) + idx,
                is_current_user: u.id === userId
            }))
        };
    }

    /**
     * Get ranking for a specific game
     */
    static async getRankingByGame(userId, gameType) {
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

        // Get rank among all players for this game
        const allPlayers = await knex('scores')
            .select('user_id')
            .where('game_type', gameType)
            .groupBy('user_id')
            .select(
                'user_id',
                knex.raw('AVG(score)::int as avg_score'),
                knex.raw('COUNT(*) as games_played'),
                knex.raw('SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*) as win_rate')
            )
            .orderByRaw('AVG(score) * (SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END)::float / COUNT(*)) DESC');

        const userRank = allPlayers.findIndex(p => p.user_id === userId) + 1;
        const totalPlayers = allPlayers.length;
        const percentile = ((totalPlayers - userRank) / totalPlayers) * 100;

        // Get nearby players
        const startIdx = Math.max(0, userRank - 3);
        const nearby = allPlayers.slice(startIdx, startIdx + 7);

        // Enrich with user details
        const userIds = nearby.map(p => p.user_id);
        const users = await knex('users')
            .whereIn('id', userIds)
            .select('id', 'username', 'display_name');

        const userMap = Object.fromEntries(users.map(u => [u.id, u]));

        return {
            user_id: userId,
            game_type: gameType,
            game_rank: userRank,
            game_rating: gameRating,
            games_played: parseInt(userStats.games_played),
            win_rate: parseFloat(userStats.win_rate || 0),
            percentile: Math.round(percentile * 10) / 10,
            tier: this.getRankTier(percentile),
            leaderboard_nearby: nearby.map((p, idx) => ({
                rank: startIdx + idx + 1,
                user_id: p.user_id,
                username: userMap[p.user_id]?.username,
                display_name: userMap[p.user_id]?.display_name,
                rating: Math.round(parseFloat(p.avg_score) * parseFloat(p.win_rate || 0)),
                is_current_user: p.user_id === userId
            }))
        };
    }

    /**
     * Get ranking among friends
     */
    static async getRankingAmongFriends(userId, gameType = null) {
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
                .orderByRaw('AVG(score) DESC');
        } else {
            // Global ELO ranking among friends
            rankings = await knex('users')
                .whereIn('id', allUserIds)
                .select('id as user_id', 'elo_rating')
                .orderBy('elo_rating', 'desc');
        }

        const userRank = rankings.findIndex(r => r.user_id === userId) + 1;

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
                rank: idx + 1,
                user_id: r.user_id,
                username: userMap[r.user_id]?.username,
                display_name: userMap[r.user_id]?.display_name,
                elo_rating: userMap[r.user_id]?.elo_rating,
                is_current_user: r.user_id === userId,
                is_friend: r.user_id !== userId
            }))
        };
    }

    /**
     * Get personal ranking history
     */
    static async getPersonalRankingHistory(userId, period = '30d') {
        // For now, return current ranking with placeholder history
        // In a real implementation, you'd have a ranking_history table
        const current = await this.getGlobalRanking(userId);

        // Calculate date range
        const days = parseInt(period) || 30;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        // Get game count history as a proxy for progress
        const history = await knex('scores')
            .where('user_id', userId)
            .where('created_at', '>=', startDate)
            .select(
                knex.raw("DATE(created_at) as date"),
                knex.raw("COUNT(*) as games_played"),
                knex.raw("AVG(score)::int as avg_score")
            )
            .groupByRaw("DATE(created_at)")
            .orderBy('date', 'asc');

        return {
            user_id: userId,
            current_rank: current.global_rank,
            current_elo: current.elo_rating,
            period: period,
            history: history.map(h => ({
                date: h.date,
                games_played: parseInt(h.games_played),
                avg_score: h.avg_score
            }))
        };
    }
}

export default RankingService;
