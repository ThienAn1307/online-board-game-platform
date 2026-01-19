import { BaseRepository } from "./BaseRepository.js";

class Message extends BaseRepository {
    constructor() {
        super("messages");
    }

    /**
     * Send a message
     */
    async sendMessage(senderId, receiverId, content) {
        return await this.create({
            sender_id: senderId,
            receiver_id: receiverId,
            content,
        });
    }

    /**
     * Get conversation between two users
     */
    async getConversation(userId1, userId2, options = {}) {
        const limit = options.limit || 50;
        const offset = options.offset || 0;

        const msgs = await this.db(this.tableName)
            .where((builder) => {
                builder
                    .where({ sender_id: userId1, receiver_id: userId2 })
                    .orWhere({ sender_id: userId2, receiver_id: userId1 });
            })
            .orderBy("created_at", "desc")
            .limit(limit)
            .offset(offset);

        // Attach sender and receiver details for each message so client can render avatars/names
        // Batch users to avoid N+1 queries: collect unique user IDs and fetch them once
        const userIds = new Set();
        msgs.forEach((m) => {
            if (m.sender_id) userIds.add(m.sender_id);
            if (m.receiver_id) userIds.add(m.receiver_id);
        });

        const users = userIds.size
            ? await this.db("users").whereIn("id", Array.from(userIds)).select("id", "username", "display_name", "avatar_url")
            : [];

        const userMap = {};
        users.forEach((u) => {
            userMap[u.id] = u;
        });

        const messagesWithUsers = msgs.map((message) => ({
            ...message,
            sender: userMap[message.sender_id] || null,
            receiver: userMap[message.receiver_id] || null,
        }));

        return messagesWithUsers;
    }

    /**
     * Get user's messages (inbox)
     */
    async getUserMessages(userId, options = {}) {
        const limit = options.limit || 50;
        const offset = options.offset || 0;
        // Fetch messages where user is either sender or receiver
        const messages = await this.db(this.tableName)
            .where((builder) => {
                builder.where({ receiver_id: userId }).orWhere({ sender_id: userId });
            })
            .orderBy("created_at", "desc")
            .limit(limit)
            .offset(offset);

        // Batch users to avoid N+1 queries
        const userIds = new Set();
        messages.forEach((m) => {
            if (m.sender_id) userIds.add(m.sender_id);
            if (m.receiver_id) userIds.add(m.receiver_id);
        });

        const users = userIds.size
            ? await this.db("users").whereIn("id", Array.from(userIds)).select("id", "username", "display_name", "avatar_url")
            : [];

        const userMap = {};
        users.forEach((u) => {
            userMap[u.id] = u;
        });

        const messagesWithUsers = messages.map((message) => ({
            ...message,
            sender: userMap[message.sender_id] || null,
            receiver: userMap[message.receiver_id] || null,
        }));

        return messagesWithUsers;
    }

    /**
     * Mark message as read
     */
    async markAsRead(messageId, userId) {
        const message = await this.findById(messageId);

        if (!message) {
            throw new Error("Message not found");
        }

        if (message.receiver_id !== userId) {
            throw new Error("Unauthorized");
        }

        return await this.update(messageId, { is_read: true });
    }

    /**
     * Get unread message count
     */
    async getUnreadCount(userId) {
        const result = await this.db(this.tableName)
            .where({ receiver_id: userId, is_read: false })
            .count("* as count");

        return parseInt(result[0].count);
    }
}

export default new Message();
