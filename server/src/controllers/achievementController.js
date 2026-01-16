import Achievement from "../models/Achievement.js";

/**
 * Get current user's achievements
 */
export async function getMyAchievements(req, res, next) {
    try {
        const userId = req.user.id;
        const achievements = await Achievement.getUserAchievements(userId);

        res.json({ achievements });
    } catch (error) {
        next(error);
    }
}

/**
 * Get specific user's achievements
 */
export async function getUserAchievements(req, res, next) {
    try {
        const { userId } = req.params;
        const achievements = await Achievement.getUserAchievements(userId);

        res.json({ achievements });
    } catch (error) {
        next(error);
    }
}

/**
 * Check and award achievements after game completion
 */
export async function checkAchievements(req, res, next) {
    try {
        const userId = req.user.id;
        const { game_type, won, time_elapsed } = req.body;

        if (!game_type) {
            return res.status(400).json({ error: "game_type is required" });
        }

        const awarded = await Achievement.checkAndAwardAchievements(userId, game_type, {
            won,
            time_elapsed,
        });

        res.json({
            message: awarded.length > 0 ? "New achievements unlocked!" : "No new achievements",
            awarded,
        });
    } catch (error) {
        next(error);
    }
}
