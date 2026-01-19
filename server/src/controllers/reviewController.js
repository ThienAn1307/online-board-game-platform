import GameReview from "../models/GameReview.js";
import ReviewReply from "../models/ReviewReply.js";
import db from "../db/connection.js";

/**
 * Helper to resolve game ID from string identifier (type) or numeric ID
 */
async function resolveGameId(identifier) {
  if (!identifier) return null;

  // If it's already a number or numeric string
  if (!isNaN(identifier)) {
    return parseInt(identifier);
  }

  // Lookup by type string
  const game = await db("games").where("type", identifier).first();
  return game ? game.id : null;
}

/**
 * Create a new review for a game
 * POST /api/games/:gameId/reviews
 */
export async function createReview(req, res, next) {
  try {
    const userId = req.user.id;
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const { rating, title, comment, playtime_hours, is_recommended } = req.body;

    const review = await GameReview.createReview(gameId, userId, {
      rating,
      title,
      comment,
      playtime_hours,
      is_recommended,
    });

    res.status(201).json({
      message: "Review created successfully",
      review,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update user's own review
 * PUT /api/games/:gameId/reviews
 */
export async function updateReview(req, res, next) {
  try {
    const userId = req.user.id;
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const { rating, title, comment, playtime_hours, is_recommended } = req.body;

    // Find the review
    const existingReview = await GameReview.getUserReview(gameId, userId);

    if (!existingReview) {
      return res.status(404).json({ error: "Review not found" });
    }

    const updatedReview = await GameReview.updateReview(
      existingReview.id,
      userId,
      {
        rating,
        title,
        comment,
        playtime_hours,
        is_recommended,
      },
    );

    res.json({
      message: "Review updated successfully",
      review: updatedReview,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete review (own or admin)
 * DELETE /api/games/:gameId/reviews
 */
export async function deleteReview(req, res, next) {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.is_admin;
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    // Find the review
    const review = await GameReview.getUserReview(gameId, userId);

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    await GameReview.deleteReview(review.id, userId, isAdmin);

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all reviews for a game
 * GET /api/games/:gameId/reviews
 */
export async function getGameReviews(req, res, next) {
  try {
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sort = req.query.sort || "newest";
    const offset = (page - 1) * limit;

    const reviews = await GameReview.getGameReviews(gameId, {
      limit,
      offset,
      sort,
    });
    const total = await GameReview.getGameReviewsCount(gameId);

    res.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get rating summary for a game
 * GET /api/games/:gameId/rating
 */
export async function getGameRating(req, res, next) {
  try {
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const summary = await GameReview.getGameRatingSummary(gameId);

    res.json(summary);
  } catch (error) {
    next(error);
  }
}

/**
 * Get current user's review for a game
 * GET /api/games/:gameId/reviews/me
 */
export async function getUserReview(req, res, next) {
  try {
    const userId = req.user.id;
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const review = await GameReview.getUserReview(gameId, userId);

    if (!review) {
      return res.status(404).json({ error: "No review found" });
    }

    res.json({ review });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a reply to a review
 * POST /api/reviews/:reviewId/replies
 */
export async function createReply(req, res, next) {
  try {
    const userId = req.user.id;
    const { reviewId } = req.params;
    const { content } = req.body;

    const reply = await ReviewReply.createReply(reviewId, userId, content);

    res.status(201).json({
      message: "Reply created successfully",
      reply,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get replies for a review
 * GET /api/reviews/:reviewId/replies
 */
export async function getReviewReplies(req, res, next) {
  try {
    const { reviewId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const replies = await ReviewReply.getReviewReplies(reviewId, {
      limit,
      offset,
    });
    const total = await ReviewReply.getReviewRepliesCount(reviewId);

    res.json({
      replies,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete own reply
 * DELETE /api/reviews/:reviewId/replies/:replyId
 */
export async function deleteReply(req, res, next) {
  try {
    const userId = req.user.id;
    const { replyId } = req.params;

    await ReviewReply.deleteReply(replyId, userId);

    res.json({ message: "Reply deleted successfully" });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all reviews across all games (admin)
 * GET /api/reviews/admin/reviews
 */
export async function getAllReviews(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const reviews = await GameReview.getAllReviews({ limit, offset });
    const total = await GameReview.getAllReviewsCount();

    res.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete any reply (admin)
 * DELETE /api/reviews/admin/replies/:replyId
 */
export async function deleteReplyAdmin(req, res, next) {
  try {
    const { replyId } = req.params;

    await ReviewReply.deleteReplyAdmin(replyId);

    res.json({ message: "Reply deleted successfully" });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete any review (admin)
 * DELETE /api/reviews/admin/reviews/:reviewId
 */
export async function deleteReviewAdmin(req, res, next) {
  try {
    const { reviewId } = req.params;

    await GameReview.deleteReviewAdmin(reviewId);

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    next(error);
  }
}

/**
 * Get all reviews for a specific game (admin)
 * GET /api/reviews/admin/games/:gameId/reviews
 */
export async function getGameReviewsAdmin(req, res, next) {
  try {
    const gameIdentifier = req.params.gameId;
    const gameId = await resolveGameId(gameIdentifier);

    if (!gameId) {
      return res.status(404).json({ error: "Game not found" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const sort = req.query.sort || "newest";
    const offset = (page - 1) * limit;

    const reviews = await GameReview.getGameReviews(gameId, {
      limit,
      offset,
      sort,
    });
    const total = await GameReview.getGameReviewsCount(gameId);

    res.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        total_pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
