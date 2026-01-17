import { BaseRepository } from "./BaseRepository.js";

class ReviewReply extends BaseRepository {
    constructor() {
        super("review_replies");
    }

    /**
     * Create a reply to a review
     */
    async createReply(reviewId, userId, content) {
        // Validation
        if (!content || content.trim().length === 0) {
            throw new Error("Reply content is required");
        }

        if (content.length > 2000) {
            throw new Error("Reply must be 2000 characters or less");
        }

        // Check if review exists
        const review = await this.db("game_reviews")
            .where({ id: reviewId })
            .first();

        if (!review) {
            throw new Error("Review not found");
        }

        return await this.create({
            review_id: reviewId,
            user_id: userId,
            content: content.trim(),
        });
    }

    /**
     * Get replies for a review with pagination
     */
    async getReviewReplies(reviewId, options = {}) {
        const { limit, offset } = options;

        let query = this.db(this.tableName)
            .where({ review_id: reviewId })
            .orderBy('created_at', 'asc');

        if (limit) query = query.limit(limit);
        if (offset) query = query.offset(offset);

        const replies = await query;

        // Enrich with user data
        const enrichedReplies = await Promise.all(
            replies.map(async (reply) => {
                const user = await this.db("users")
                    .where({ id: reply.user_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                return {
                    ...reply,
                    user,
                };
            })
        );

        return enrichedReplies;
    }

    /**
     * Get count of replies for a review
     */
    async getReviewRepliesCount(reviewId) {
        const result = await this.db(this.tableName)
            .where({ review_id: reviewId })
            .count("* as count")
            .first();

        return parseInt(result.count);
    }

    /**
     * Delete user's own reply
     */
    async deleteReply(replyId, userId) {
        const reply = await this.findById(replyId);

        if (!reply) {
            throw new Error("Reply not found");
        }

        if (reply.user_id !== userId) {
            throw new Error("You can only delete your own reply");
        }

        return await this.delete(replyId);
    }

    /**
     * Delete any reply (admin)
     */
    async deleteReplyAdmin(replyId) {
        const reply = await this.findById(replyId);

        if (!reply) {
            throw new Error("Reply not found");
        }

        return await this.delete(replyId);
    }
}

export default new ReviewReply();
