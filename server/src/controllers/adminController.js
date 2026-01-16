import User from "../models/User.js";
import Score from "../models/Score.js";
import Message from "../models/Message.js";
import GameState from "../models/GameState.js";
import SystemSetting from "../models/SystemSetting.js";

/**
 * Get system statistics
 */
export async function getStats(req, res, next) {
    try {
        const totalUsers = await User.count();
        const activeUsers = await User.count({ is_active: true });
        const totalMessages = await Message.count();
        const totalScores = await Score.count();
        const totalGameStates = await GameState.count();

        // Get recent users
        const recentUsers = await User.findAll({
            limit: 5,
            orderBy: [{ column: "created_at", order: "desc" }],
        });

        // Get active games count by type
        const activeGamesByType = await GameState.db("game_states")
            .select("game_type")
            .count("* as count")
            .where({ is_completed: false })
            .groupBy("game_type");

        res.json({
            stats: {
                total_users: totalUsers,
                active_users: activeUsers,
                total_messages: totalMessages,
                total_scores: totalScores,
                total_game_states: totalGameStates,
            },
            recent_users: recentUsers.map((u) => User.sanitizeUser(u)),
            active_games: activeGamesByType,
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
