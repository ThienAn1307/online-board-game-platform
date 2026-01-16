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

        return await this.db(this.tableName)
            .where((builder) => {
                builder
                    .where({ sender_id: userId1, receiver_id: userId2 })
                    .orWhere({ sender_id: userId2, receiver_id: userId1 });
            })
            .orderBy("created_at", "desc")
            .limit(limit)
            .offset(offset);
    }

    /**
     * Get user's messages (inbox)
     */
    async getUserMessages(userId, options = {}) {
        const limit = options.limit || 50;
        const offset = options.offset || 0;

        const messages = await this.db(this.tableName)
            .where({ receiver_id: userId })
            .orderBy("created_at", "desc")
            .limit(limit)
            .offset(offset);

        // Get sender details
        const messagesWithSender = await Promise.all(
            messages.map(async (message) => {
                const sender = await this.db("users")
                    .where({ id: message.sender_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...message,
                    sender,
                };
            })
        );

        return messagesWithSender;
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
