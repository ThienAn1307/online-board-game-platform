import { BaseRepository } from "./BaseRepository.js";

class GameReview extends BaseRepository {
    constructor() {
        super("game_reviews");
    }

    /**
     * Create a new review with validation
     */
    async createReview(gameId, userId, reviewData) {
        const { rating, title, comment, playtime_hours, is_recommended } = reviewData;

        // Validation
        if (!rating || rating < 1 || rating > 5) {
            throw new Error("Rating must be between 1 and 5");
        }

        if (!comment || comment.trim().length === 0) {
            throw new Error("Comment is required");
        }

        if (comment.length > 5000) {
            throw new Error("Comment must be 5000 characters or less");
        }

        if (title && title.length > 200) {
            throw new Error("Title must be 200 characters or less");
        }

        if (playtime_hours && playtime_hours < 0) {
            throw new Error("Playtime must be non-negative");
        }

        // Check if game exists
        const game = await this.db("games").where({ id: gameId }).first();
        if (!game) {
            throw new Error("Game not found");
        }

        // Check if user already reviewed this game
        const existing = await this.db(this.tableName)
            .where({ game_id: gameId, user_id: userId })
            .first();

        if (existing) {
            throw new Error("You have already reviewed this game. Use update instead.");
        }

        return await this.create({
            game_id: gameId,
            user_id: userId,
            rating: parseInt(rating),
            title: title || null,
            comment: comment.trim(),
            playtime_hours: playtime_hours ? parseInt(playtime_hours) : null,
            is_recommended: is_recommended !== undefined ? is_recommended : true,
        });
    }

    /**
     * Update user's own review
     */
    async updateReview(reviewId, userId, updates) {
        const { rating, title, comment, playtime_hours, is_recommended } = updates;

        // Validation
        if (rating && (rating < 1 || rating > 5)) {
            throw new Error("Rating must be between 1 and 5");
        }

        if (comment !== undefined && comment.trim().length === 0) {
            throw new Error("Comment cannot be empty");
        }

        if (comment && comment.length > 5000) {
            throw new Error("Comment must be 5000 characters or less");
        }

        if (title && title.length > 200) {
            throw new Error("Title must be 200 characters or less");
        }

        if (playtime_hours && playtime_hours < 0) {
            throw new Error("Playtime must be non-negative");
        }

        // Check ownership
        const review = await this.findById(reviewId);
        if (!review) {
            throw new Error("Review not found");
        }

        if (review.user_id !== userId) {
            throw new Error("You can only update your own review");
        }

        const updateData = {};
        if (rating) updateData.rating = parseInt(rating);
        if (title !== undefined) updateData.title = title || null;
        if (comment) updateData.comment = comment.trim();
        if (playtime_hours !== undefined) updateData.playtime_hours = playtime_hours ? parseInt(playtime_hours) : null;
        if (is_recommended !== undefined) updateData.is_recommended = is_recommended;

        return await this.update(reviewId, updateData);
    }

    /**
     * Delete review (user's own or admin can delete any)
     */
    async deleteReview(reviewId, userId, isAdmin = false) {
        const review = await this.findById(reviewId);

        if (!review) {
            throw new Error("Review not found");
        }

        // Check permission: must be owner or admin
        if (!isAdmin && review.user_id !== userId) {
            throw new Error("You can only delete your own review");
        }

        return await this.delete(reviewId);
    }

    /**
     * Get user's review for a specific game
     */
    async getUserReview(gameId, userId) {
        const review = await this.db(this.tableName)
            .where({ game_id: gameId, user_id: userId })
            .first();

        if (!review) {
            return null;
        }

        // Enrich with user data
        const user = await this.db("users")
            .where({ id: review.user_id })
            .select("id", "username", "display_name", "avatar_url")
            .first();

        return {
            ...review,
            user,
        };
    }

    /**
     * Get all reviews for a game with pagination and sorting
     */
    async getGameReviews(gameId, options = {}) {
        const { limit, offset, sort = 'newest' } = options;

        let query = this.db(this.tableName)
            .where({ game_id: gameId });

        // Sorting
        switch (sort) {
            case 'newest':
                query = query.orderBy('created_at', 'desc');
                break;
            case 'oldest':
                query = query.orderBy('created_at', 'asc');
                break;
            case 'highest':
                query = query.orderBy('rating', 'desc');
                break;
            case 'lowest':
                query = query.orderBy('rating', 'asc');
                break;
            default:
                query = query.orderBy('created_at', 'desc');
        }

        if (limit) query = query.limit(limit);
        if (offset) query = query.offset(offset);

        const reviews = await query;

        // Enrich with user data and reply count
        const enrichedReviews = await Promise.all(
            reviews.map(async (review) => {
                const user = await this.db("users")
                    .where({ id: review.user_id })
                    .select("id", "username", "display_name", "avatar_url")
                    .first();

                const [{ count }] = await this.db("review_replies")
                    .where({ review_id: review.id })
                    .count("* as count");

                return {
                    ...review,
                    user,
                    reply_count: parseInt(count),
                };
            })
        );

        return enrichedReviews;
    }

    /**
     * Get count of reviews for a game
     */
    async getGameReviewsCount(gameId) {
        const result = await this.db(this.tableName)
            .where({ game_id: gameId })
            .count("* as count")
            .first();

        return parseInt(result.count);
    }

    /**
     * Get rating summary for a game
     */
    async getGameRatingSummary(gameId) {
        // Get counts for each rating
        const distribution = await this.db(this.tableName)
            .where({ game_id: gameId })
            .select('rating')
            .count('* as count')
            .groupBy('rating');

        // Calculate total and average
        const total = distribution.reduce((sum, item) => sum + parseInt(item.count), 0);

        let average = 0;
        if (total > 0) {
            const sum = distribution.reduce((sum, item) => sum + (item.rating * parseInt(item.count)), 0);
            average = sum / total;
        }

        // Format distribution as object
        const ratingDistribution = {
            1: 0,
            2: 0,
            3: 0,
            4: 0,
            5: 0,
        };

        distribution.forEach(item => {
            ratingDistribution[item.rating] = parseInt(item.count);
        });

        // Calculate recommended percentage
        const recommendedCount = await this.db(this.tableName)
            .where({ game_id: gameId, is_recommended: true })
            .count('* as count')
            .first();

        const recommendedPercentage = total > 0
            ? parseFloat(((parseInt(recommendedCount.count) / total) * 100).toFixed(1))
            : 0;

        return {
            average_rating: parseFloat(average.toFixed(2)),
            total_reviews: total,
            rating_distribution: ratingDistribution,
            recommended_percentage: recommendedPercentage,
        };
    }

    /**
     * Get all reviews (admin) with pagination
     */
    async getAllReviews(options = {}) {
        const { limit, offset } = options;

        let query = this.db(this.tableName)
            .orderBy('created_at', 'desc');

        if (limit) query = query.limit(limit);
        if (offset) query = query.offset(offset);

        const reviews = await query;

        // Enrich with user and game data
        const enrichedReviews = await Promise.all(
            reviews.map(async (review) => {
                const user = await this.db("users")
                    .where({ id: review.user_id })
                    .select("id", "username", "display_name")
                    .first();

                const game = await this.db("games")
                    .where({ id: review.game_id })
                    .select("id", "name", "type")
                    .first();

                return {
                    ...review,
                    user,
                    game,
                };
            })
        );

        return enrichedReviews;
    }

    /**
     * Get total count of all reviews (admin)
     */
    async getAllReviewsCount() {
        const result = await this.db(this.tableName)
            .count("* as count")
            .first();

        return parseInt(result.count);
    }

    /**
     * Delete any review (admin only)
     */
    async deleteReviewAdmin(reviewId) {
        const review = await this.findById(reviewId);

        if (!review) {
            throw new Error("Review not found");
        }

        return await this.delete(reviewId);
    }
}

export default new GameReview();
