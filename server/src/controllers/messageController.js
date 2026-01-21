import Message from "../models/Message.js";
import User from "../models/User.js";
import { getIO } from "../utils/socket.js";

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

        try {
            const io = getIO();
            io.to(`user:${receiver_id}`).emit("notification:new", {
                type: "message",
                message,
            });
        } catch (err) {
            // ignore if socket not initialized
        }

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

        try {
            const io = getIO();
            if (message && message.from_user_id) {
                io.to(`user:${message.from_user_id}`).emit("message:read", {
                    message_id: message.message_id || id,
                    reader_id: userId,
                });
            }
        } catch (err) {
            // ignore if socket not initialized
        }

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

/**
 * Create or get a conversation (lightweight)
 */
export async function createConversation(req, res, next) {
    try {
        const userId = req.user.id;
        const { participant_id } = req.body;

        if (!participant_id) return res.status(400).json({ error: "participant_id is required" });

        if (String(participant_id) === String(userId)) {
            return res.status(400).json({ error: "Cannot create conversation with yourself" });
        }

        const other = await User.findById(participant_id);
        if (!other) return res.status(404).json({ error: "User not found" });

        const a = Number(userId);
        const b = Number(participant_id);
        const convId = a < b ? `${a}-${b}` : `${b}-${a}`;

        res.status(201).json({
            conversation_id: convId,
            participants: [userId, participant_id],
            participant: User.sanitizeUser(other),
        });
    } catch (err) {
        next(err);
    }
}
