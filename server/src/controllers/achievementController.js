import Achievement from "../models/Achievement.js";
import User from "../models/User.js";
import knex from "../db/connection.js";
import PrivacyService from "../services/PrivacyService.js";

/**
 * Get current user's achievements
 */
export async function getMyAchievements(req, res, next) {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const achievements = await Achievement.getUserAchievements(userId, { limit, offset });
        const totalCount = await Achievement.getUserAchievementsCount(userId);

        // Get hidden achievements to mark them
        const hiddenIds = await User.getHiddenAchievementIds(userId);
        const hiddenSet = new Set(hiddenIds);

        const mappedAchievements = achievements.map(ach => ({
            ...ach,
            is_hidden: hiddenSet.has(ach.id)
        }));

        res.json({
            achievements: mappedAchievements,
            pagination: {
                page,
                limit,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get user achievements respecting privacy settings
 */
export async function getUserAchievements(req, res, next) {
    try {
        // Support both routes: /users/:id/achievements and /achievements/user/:userId
        const paramId = req.params.userId ?? req.params.id;
        const viewerId = req.user ? req.user.id : null;
        const isAdmin = req.user ? (req.user.is_admin === true || req.user.is_admin === 1) : false;
        const targetUserId = Number.isFinite(Number(paramId)) ? parseInt(paramId) : null;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // 1. Check global privacy (admin bypass)
        if (targetUserId === null) {
            return res.status(400).json({ error: 'Invalid user id' });
        }

        const canView = await PrivacyService.canViewAchievements(targetUserId, viewerId, isAdmin);

        if (!canView) {
            // If private, return empty or limit info?
            // Usually returns empty list or 403.
            // But if profile is public but achievements are private, we might return empty list.
            return res.json({
                achievements: [],
                pagination: {
                    page,
                    limit,
                    total: 0,
                    totalPages: 0
                }
            });
        }

        // 2. Get all achievements
        const achievements = await Achievement.getUserAchievements(targetUserId, { limit, offset });
        const totalCount = await Achievement.getUserAchievementsCount(targetUserId);

        // 3. Get hidden achievements
        const hiddenIds = await User.getHiddenAchievementIds(targetUserId);
        const hiddenSet = new Set(hiddenIds);

        // 4. Filter or mark hidden
        // If viewer is owner, show all but mark hidden
        // If viewer is not owner, filter out hidden
        const isOwner = viewerId === targetUserId;

        const visibleAchievements = achievements.filter(ach => {
            if (isOwner) return true;
            return !hiddenSet.has(ach.id);
        }).map(ach => ({
            ...ach,
            is_hidden: hiddenSet.has(ach.id)
        }));

        // Adjust total count if filtering hidden achievements
        const visibleTotal = isOwner ? totalCount : totalCount - hiddenIds.length;

        res.json({
            achievements: visibleAchievements,
            pagination: {
                page,
                limit,
                total: visibleTotal,
                totalPages: Math.ceil(visibleTotal / limit)
            }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Hide an achievement
 */
export async function hideAchievement(req, res, next) {
    try {
        const { id, achievementId } = req.params;
        const userId = parseInt(id);

        if (req.user.id !== userId) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        // Verify achievement belongs to user
        const achievement = await knex('achievements')
            .where({ id: achievementId, user_id: userId })
            .first();

        if (!achievement) {
            return res.status(404).json({ error: "Achievement not found" });
        }

        // Insert into hidden
        await knex('user_hidden_achievements')
            .insert({
                user_id: userId,
                achievement_id: achievementId
            })
            .onConflict(['user_id', 'achievement_id'])
            .ignore();

        res.json({ message: "Achievement hidden successfully" });
    } catch (error) {
        next(error);
    }
}

/**
 * Unhide an achievement
 */
export async function unhideAchievement(req, res, next) {
    try {
        const { id, achievementId } = req.params;
        const userId = parseInt(id);

        if (req.user.id !== userId) {
            return res.status(403).json({ error: "Unauthorized" });
        }

        await knex('user_hidden_achievements')
            .where({
                user_id: userId,
                achievement_id: achievementId
            })
            .del();

        res.json({ message: "Achievement unhidden successfully" });
    } catch (error) {
        next(error);
    }
}

/**
 * Check and award achievements
 */
export async function checkAchievements(req, res, next) {
    try {
        const userId = req.user.id;
        const { gameType, result } = req.body;

        if (!gameType || !result) {
            return res.status(400).json({ error: "Missing gameType or result" });
        }

        const newAchievements = await Achievement.checkAndAwardAchievements(userId, gameType, result);

        res.json({
            message: "Achievements checked",
            newAchievements
        });
    } catch (error) {
        next(error);
    }
}
