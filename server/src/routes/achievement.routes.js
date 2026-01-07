import express from "express";
import * as achievementController from "../controllers/achievementController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get current user's achievements
router.get("/", achievementController.getMyAchievements);

// Get specific user's achievements
router.get("/user/:userId", achievementController.getUserAchievements);

// Check and award achievements
router.post("/check", achievementController.checkAchievements);

export default router;
