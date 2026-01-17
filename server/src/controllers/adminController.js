import User from "../models/User.js";
import Score from "../models/Score.js";
import Message from "../models/Message.js";
import GameState from "../models/GameState.js";
import SystemSetting from "../models/SystemSetting.js";
import GameReview from "../models/GameReview.js";
import { getDateRange, applyDateFilter, isValidPeriod, getPeriodLabel } from "../utils/dateHelpers.js";

/**
 * Get system statistics with time-based filtering
 */
export async function getStats(req, res, next) {
    try {
        // Get period from query params (default: 'all')
        const period = req.query.period || 'all';

        // Validate period
        if (!isValidPeriod(period)) {
            return res.status(400).json({
                error: "Invalid period. Must be one of: week, month, year, all"
            });
        }

        const { startDate, endDate } = getDateRange(period);

        // Total users (all time for context)
        const totalUsers = await User.count();
        const activeUsers = await User.count({ is_active: true });

        // New users in period
        let newUsersQuery = User.db("users").count("* as count");
        if (startDate) {
            newUsersQuery = applyDateFilter(newUsersQuery, "created_at", startDate, endDate);
        }
        const [{ count: newUsers }] = await newUsersQuery;

        // Total scores in period
        let scoresQuery = Score.db("scores").count("* as count");
        if (startDate) {
            scoresQuery = applyDateFilter(scoresQuery, "created_at", startDate, endDate);
        }
        const [{ count: totalScores }] = await scoresQuery;

        // Total games played in period
        let gamesPlayedQuery = Score.db("scores")
            .countDistinct("game_type as count");
        if (startDate) {
            gamesPlayedQuery = applyDateFilter(gamesPlayedQuery, "created_at", startDate, endDate);
        }
        const [{ count: gamesPlayed }] = await gamesPlayedQuery;

        // Get recent users (always show latest regardless of period)
        const recentUsers = await User.findAll({
            limit: 5,
            orderBy: [{ column: "created_at", order: "desc" }],
        });

        // Get hot games (top 10 games by active players in period)
        let hotGamesQuery = GameState.db("game_states")
            .join("games", "game_states.game_type", "games.type")
            .where("game_states.is_completed", false);

        if (startDate) {
            hotGamesQuery = applyDateFilter(hotGamesQuery, "game_states.created_at", startDate, endDate);
        }

        const hotGames = await hotGamesQuery
            .select(
                "games.id",
                "games.name",
                "games.type",
                "games.category",
                "games.icon_url"
            )
            .count("game_states.id as active_players")
            .groupBy(
                "games.id",
                "games.name",
                "games.type",
                "games.category",
                "games.icon_url"
            )
            .orderBy("active_players", "desc")
            .limit(10);

        // Get best-rated games (top 10 by average rating in period)
        let bestRatedGamesQuery = GameReview.db("game_reviews")
            .join("games", "game_reviews.game_id", "games.id");

        if (startDate) {
            bestRatedGamesQuery = applyDateFilter(bestRatedGamesQuery, "game_reviews.created_at", startDate, endDate);
        }

        const bestRatedGamesRaw = await bestRatedGamesQuery
            .select(
                "games.id",
                "games.name",
                "games.type",
                "games.category",
                "games.icon_url"
            )
            .avg("game_reviews.rating as avg_rating")
            .count("game_reviews.id as review_count")
            .groupBy(
                "games.id",
                "games.name",
                "games.type",
                "games.category",
                "games.icon_url"
            )
            .having("review_count", ">=", 1)
            .orderBy("avg_rating", "desc")
            .orderBy("review_count", "desc")
            .limit(10);

        const bestRatedGames = bestRatedGamesRaw.map((game) => ({
            ...game,
            avg_rating: parseFloat(parseFloat(game.avg_rating).toFixed(2)),
            review_count: parseInt(game.review_count),
        }));

        // Get all games with interaction statistics
        const allGames = await GameReview.db("games")
            .select("games.*")
            .orderBy("games.name", "asc");

        const gamesWithStats = await Promise.all(
            allGames.map(async (game) => {
                // Count plays (scores for this game in period)
                let playsQuery = Score.db("scores")
                    .where("game_type", game.type)
                    .count("* as play_count");

                if (startDate) {
                    playsQuery = applyDateFilter(playsQuery, "created_at", startDate, endDate);
                }
                const [{ play_count }] = await playsQuery;

                // Count favorites (in period)
                let favoritesQuery = User.db("user_favorite_games")
                    .where("game_id", game.id)
                    .count("* as favorite_count");

                if (startDate) {
                    favoritesQuery = applyDateFilter(favoritesQuery, "created_at", startDate, endDate);
                }
                const [{ favorite_count }] = await favoritesQuery;

                // Count reviews (in period)
                let reviewsQuery = GameReview.db("game_reviews")
                    .where("game_id", game.id)
                    .count("* as review_count");

                if (startDate) {
                    reviewsQuery = applyDateFilter(reviewsQuery, "created_at", startDate, endDate);
                }
                const [{ review_count }] = await reviewsQuery;

                // Get average rating (in period)
                let ratingQuery = GameReview.db("game_reviews")
                    .where("game_id", game.id);

                if (startDate) {
                    ratingQuery = applyDateFilter(ratingQuery, "created_at", startDate, endDate);
                }

                const ratingResult = await ratingQuery
                    .avg("rating as avg_rating")
                    .first();

                const avgRating = ratingResult.avg_rating
                    ? parseFloat(parseFloat(ratingResult.avg_rating).toFixed(2))
                    : 0;

                return {
                    id: game.id,
                    name: game.name,
                    type: game.type,
                    category: game.category,
                    icon_url: game.icon_url,
                    is_active: game.is_active,
                    interactions: {
                        play_count: parseInt(play_count),
                        favorite_count: parseInt(favorite_count),
                        review_count: parseInt(review_count),
                        avg_rating: avgRating,
                    },
                };
            })
        );

        res.json({
            period: {
                type: period,
                label: getPeriodLabel(period),
                start_date: startDate,
                end_date: endDate,
            },
            stats: {
                total_users: totalUsers,
                active_users: activeUsers,
                new_users: parseInt(newUsers),
                total_scores: parseInt(totalScores),
                games_played: parseInt(gamesPlayed),
            },
            recent_users: recentUsers.map((u) => User.sanitizeUser(u)),
            hot_games: hotGames.map((g) => ({
                ...g,
                active_players: parseInt(g.active_players),
            })),
            best_rated_games: bestRatedGames,
            games_with_interactions: gamesWithStats,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get time-series statistics for charts
 */
export async function getTimeSeriesStats(req, res, next) {
    try {
        const period = req.query.period || 'month';
        const metric = req.query.metric || 'users'; // users, scores, games

        if (!isValidPeriod(period)) {
            return res.status(400).json({
                error: "Invalid period. Must be one of: week, month, year, all"
            });
        }

        const { startDate, endDate } = getDateRange(period);

        // Determine grouping format based on period
        let dateFormat;
        let groupByFormat;

        if (period === 'week') {
            dateFormat = '%Y-%m-%d';
            groupByFormat = 'day';
        } else if (period === 'month') {
            dateFormat = '%Y-%m-%d';
            groupByFormat = 'day';
        } else if (period === 'year') {
            dateFormat = '%Y-%m';
            groupByFormat = 'month';
        } else {
            dateFormat = '%Y-%m';
            groupByFormat = 'month';
        }

        let data = [];

        // Get data based on metric type
        if (metric === 'users') {
            let query = User.db('users')
                .select(User.db.raw(`DATE_FORMAT(created_at, '${dateFormat}') as date`))
                .count('* as count');

            if (startDate) {
                query = applyDateFilter(query, 'created_at', startDate, endDate);
            }

            data = await query
                .groupBy(User.db.raw(`DATE_FORMAT(created_at, '${dateFormat}')`))
                .orderBy('date', 'asc');

        } else if (metric === 'scores') {
            let query = Score.db('scores')
                .select(Score.db.raw(`DATE_FORMAT(created_at, '${dateFormat}') as date`))
                .count('* as count');

            if (startDate) {
                query = applyDateFilter(query, 'created_at', startDate, endDate);
            }

            data = await query
                .groupBy(Score.db.raw(`DATE_FORMAT(created_at, '${dateFormat}')`))
                .orderBy('date', 'asc');

        } else if (metric === 'games') {
            let query = Score.db('scores')
                .select(Score.db.raw(`DATE_FORMAT(created_at, '${dateFormat}') as date`))
                .countDistinct('game_type as count');

            if (startDate) {
                query = applyDateFilter(query, 'created_at', startDate, endDate);
            }

            data = await query
                .groupBy(Score.db.raw(`DATE_FORMAT(created_at, '${dateFormat}')`))
                .orderBy('date', 'asc');
        } else {
            return res.status(400).json({
                error: "Invalid metric. Must be one of: users, scores, games"
            });
        }

        res.json({
            period: {
                type: period,
                label: getPeriodLabel(period),
                start_date: startDate,
                end_date: endDate,
            },
            metric,
            group_by: groupByFormat,
            data: data.map(d => ({
                date: d.date,
                count: parseInt(d.count)
            }))
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get all settings
 */
export async function getSettings(req, res, next) {
    try {
        const settings = await SystemSetting.getAllSettings();

        res.json({ settings });
    } catch (error) {
        next(error);
    }
}

/**
 * Update settings
 */
export async function updateSettings(req, res, next) {
    try {
        const { key, value } = req.body;

        if (!key || value === undefined) {
            return res.status(400).json({ error: "key and value are required" });
        }

        const setting = await SystemSetting.setSetting(key, value);

        res.json({
            message: "Setting updated successfully",
            setting,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Toggle game enabled/disabled
 */
export async function toggleGame(req, res, next) {
    try {
        const { gameType } = req.params;
        const { enabled } = req.body;

        if (enabled === undefined) {
            return res.status(400).json({ error: "enabled is required" });
        }

        const setting = await SystemSetting.toggleGame(gameType, enabled);

        res.json({
            message: `Game ${gameType} ${enabled ? "enabled" : "disabled"}`,
            setting,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Update game settings (board size, etc.)
 */
export async function updateGameSettings(req, res, next) {
    try {
        const { gameType } = req.params;
        const settings = req.body;

        const key = `game_${gameType}_settings`;
        const setting = await SystemSetting.setSetting(key, settings);

        res.json({
            message: `Settings for ${gameType} updated`,
            setting,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get all users with filters and pagination (Admin only)
 */
export async function getAllUsers(req, res, next) {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            is_active,
            is_admin,
            sort_by = 'created_at',
            sort_order = 'desc'
        } = req.query;

        // Build filters
        const filters = {};
        if (search) filters.search = search;
        if (is_active !== undefined) filters.is_active = is_active === 'true';
        if (is_admin !== undefined) filters.is_admin = is_admin === 'true';

        // Build options
        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            sort_by,
            sort_order
        };

        // Get users and total count
        const users = await User.findAllWithFilters(filters, options);
        const total = await User.countWithFilters(filters);

        // Get stats for each user
        const usersWithStats = await Promise.all(
            users.map(async (user) => {
                const stats = await User.getUserStats(user.id);
                return { ...user, stats };
            })
        );

        res.json({
            users: usersWithStats,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                total_pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user by ID with full details (Admin only)
 */
export async function getUserById(req, res, next) {
    try {
        const { id } = req.params;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const sanitized = User.sanitizeUser(user);
        const stats = await User.getUserStats(id);

        res.json({
            user: sanitized,
            stats
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Update user information (Admin only)
 */
export async function updateUser(req, res, next) {
    try {
        const { id } = req.params;
        const updates = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updated = await User.updateUserAdmin(id, updates);
        const sanitized = User.sanitizeUser(updated);

        res.json({
            message: 'User updated successfully',
            user: sanitized
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Toggle user active status (Admin only)
 */
export async function toggleUserActive(req, res, next) {
    try {
        const { id } = req.params;
        const { is_active } = req.body;

        if (is_active === undefined) {
            return res.status(400).json({ error: 'is_active is required' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updated = await User.toggleActive(id, is_active);
        const sanitized = User.sanitizeUser(updated);

        res.json({
            message: `User account ${is_active ? 'activated' : 'deactivated'} successfully`,
            user: sanitized
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Change user admin role (Admin only)
 */
export async function changeUserRole(req, res, next) {
    try {
        const { id } = req.params;
        const { is_admin } = req.body;

        if (is_admin === undefined) {
            return res.status(400).json({ error: 'is_admin is required' });
        }

        // Prevent admin from demoting themselves
        if (parseInt(id) === req.user.id && !is_admin) {
            return res.status(400).json({ error: 'Cannot demote yourself' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const updated = await User.changeRole(id, is_admin);
        const sanitized = User.sanitizeUser(updated);

        res.json({
            message: `User ${is_admin ? 'promoted to admin' : 'demoted from admin'} successfully`,
            user: sanitized
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Delete user permanently (Admin only)
 */
export async function deleteUser(req, res, next) {
    try {
        const { id } = req.params;
        const { confirm } = req.body;

        if (!confirm) {
            return res.status(400).json({ error: 'Confirmation required to delete user' });
        }

        // Prevent admin from deleting themselves
        if (parseInt(id) === req.user.id) {
            return res.status(400).json({ error: 'Cannot delete your own account' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        await User.deleteUser(id);

        res.json({
            message: 'User deleted successfully',
            deleted_user_id: parseInt(id)
        });
    } catch (error) {
        next(error);
    }
}

