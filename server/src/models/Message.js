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
        const messagesWithUsers = await Promise.all(
            msgs.map(async (message) => {
                const [sender, receiver] = await Promise.all([
                    this.db("users").where({ id: message.sender_id }).select("id", "username", "display_name", "avatar_url").first(),
                    this.db("users").where({ id: message.receiver_id }).select("id", "username", "display_name", "avatar_url").first(),
                ]);

                return {
                    ...message,
                    sender,
                    receiver,
                };
            })
        );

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

        // Attach sender and receiver details for each message
        const messagesWithUsers = await Promise.all(
            messages.map(async (message) => {
                const [sender, receiver] = await Promise.all([
                    this.db("users").where({ id: message.sender_id }).select("id", "username", "display_name", "avatar_url").first(),
                    this.db("users").where({ id: message.receiver_id }).select("id", "username", "display_name", "avatar_url").first(),
                ]);

                return {
                    ...message,
                    sender,
                    receiver,
                };
            })
        );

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
