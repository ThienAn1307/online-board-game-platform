import Message from "../models/Message.js";

/**
 * Get user's messages (inbox)
 */
export async function getMessages(req, res, next) {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        const messages = await Message.getUserMessages(userId, { limit, offset });
        const unreadCount = await Message.getUnreadCount(userId);

        res.json({
            messages,
            unread_count: unreadCount,
            pagination: { page, limit },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Get conversation with another user
 */
export async function getConversation(req, res, next) {
    try {
        const userId = req.user.id;
        const { otherUserId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 50;
        const offset = (page - 1) * limit;

        const messages = await Message.getConversation(userId, otherUserId, { limit, offset });

        res.json({
            messages,
            pagination: { page, limit },
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Send message
 */
export async function sendMessage(req, res, next) {
    try {
        const senderId = req.user.id;
        const { receiver_id, content } = req.body;

        if (!receiver_id || !content) {
            return res.status(400).json({ error: "receiver_id and content are required" });
        }

        if (receiver_id === senderId) {
            return res.status(400).json({ error: "Cannot send message to yourself" });
        }

        const message = await Message.sendMessage(senderId, receiver_id, content);

        res.status(201).json({
            message: "Message sent successfully",
            data: message,
        });
    } catch (error) {
        next(error);
    }
}

/**
 * Mark message as read
 */
export async function markAsRead(req, res, next) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const message = await Message.markAsRead(id, userId);

        res.json({
            message: "Message marked as read",
            data: message,
        });
    } catch (error) {
        if (error.message === "Message not found") {
            return res.status(404).json({ error: error.message });
        }
        if (error.message === "Unauthorized") {
            return res.status(403).json({ error: error.message });
        }
        next(error);
    }
}

/**
 * Delete message
 */
export async function deleteMessage(req, res, next) {
    try {
        const { id } = req.params;

        const deleted = await Message.delete(id);

        if (!deleted) {
            return res.status(404).json({ error: "Message not found" });
        }

        res.json({ message: "Message deleted successfully" });
    } catch (error) {
        next(error);
    }
}
