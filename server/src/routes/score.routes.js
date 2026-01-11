import express from "express";
import * as scoreController from "../controllers/scoreController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get leaderboard for specific game
router.get("/leaderboard/:gameType", scoreController.getLeaderboard);

// Get friends' scores
router.get("/friends", scoreController.getFriendsScores);

// Submit new score
router.post("/", scoreController.submitScore);

// Get user's scores
router.get("/user/:userId", scoreController.getUserScores);

// Get user's match history
router.get("/user/:userId/history", scoreController.getMatchHistory);

// Admin only - get score statistics
router.get("/stats", requireAdmin, scoreController.getScoreStats);

export default router;
