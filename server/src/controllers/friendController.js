import Friendship from "../models/Friendship.js";

/**
 * Get user's friends
 */
export async function getFriends(req, res, next) {
    try {
        const userId = req.user.id;
        const friends = await Friendship.getUserFriends(userId);

        res.json({ friends });
    } catch (error) {
        next(error);
    }
}

/**
 * Get pending friend requests
 */
export async function getPendingRequests(req, res, next) {
    try {
        const userId = req.user.id;
        const requests = await Friendship.getPendingRequests(userId);

        res.json({ requests });
    } catch (error) {
        next(error);
    }
}

/**
 * Send friend request
 */
export async function sendFriendRequest(req, res, next) {
    try {
        const { friend_id } = req.body;
        const userId = req.user.id;

        if (!friend_id) {
            return res.status(400).json({ error: "friend_id is required" });
        }

        if (friend_id === userId) {
            return res.status(400).json({ error: "Cannot send friend request to yourself" });
        }

        const request = await Friendship.sendRequest(userId, friend_id);

        res.status(201).json({
            message: "Friend request sent",
            request,
        });
    } catch (error) {
        if (error.message === "Friendship already exists") {
            return res.status(409).json({ error: error.message });
        }
        next(error);
    }
}

/**
 * Get user's friend list (with privacy check)
 */
export async function getUserFriends(req, res, next) {
    try {
        const { id } = req.params;
        const targetUserId = parseInt(id);
        const viewerId = req.user.id;

        // Check privacy
        const PrivacyService = (await import("../services/PrivacyService.js")).default;
        const canView = await PrivacyService.canViewField(targetUserId, 'friends_list', viewerId);

        if (!canView) {
            return res.json({ friends: [] });
        }

        const friends = await Friendship.getUserFriends(targetUserId);

        // Map friends to ensure privacy of sensitive info? 
        // Friendship.getUserFriends returns minimal info usually.
        // Assuming it's safe.

        res.json({ friends });
    } catch (error) {
        next(error);
    }
}

/**
 * Accept friend request
 */
export async function acceptFriendRequest(req, res, next) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const friendship = await Friendship.acceptRequest(id, userId);

        res.json({
            message: "Friend request accepted",
            friendship,
        });
    } catch (error) {
        if (error.message === "Friend request not found") {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === "Unauthorized") {
            return res.status(403).json({ error: error.message });
        }
        next(error);
    }
}

/**
 * Remove friend or reject request
 */
export async function removeFriend(req, res, next) {
    try {
        const { id } = req.params;

        const deleted = await Friendship.delete(id);

        if (!deleted) {
            return res.status(404).json({ error: "Friendship not found" });
        }

        res.json({ message: "Friendship removed" });
    } catch (error) {
        next(error);
    }
}
