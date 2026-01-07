import express from "express";
import * as adminController from "../controllers/adminController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication and admin privileges
router.use(authenticate);
router.use(requireAdmin);

// Get system statistics
router.get("/stats", adminController.getStats);

// Get all settings
router.get("/settings", adminController.getSettings);

// Update settings
router.put("/settings", adminController.updateSettings);

// Toggle game enabled/disabled
router.put("/game/:gameType/toggle", adminController.toggleGame);

// Update game-specific settings
router.put("/game/:gameType/settings", adminController.updateGameSettings);

export default router;
