import express from "express";
import * as reviewController from "../controllers/reviewController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// Reply routes (authenticated)
router.post("/:reviewId/replies", authenticate, reviewController.createReply);
router.get("/:reviewId/replies", reviewController.getReviewReplies);
router.delete("/:reviewId/replies/:replyId", authenticate, reviewController.deleteReply);

// Admin routes
router.get("/admin/reviews", authenticate, requireAdmin, reviewController.getAllReviews);
router.delete("/admin/replies/:replyId", authenticate, requireAdmin, reviewController.deleteReplyAdmin);

export default router;
