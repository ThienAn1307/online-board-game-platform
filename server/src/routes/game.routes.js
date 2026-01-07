import express from "express";
import * as gameController from "../controllers/gameController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// Public route - get available game types
router.get("/types", gameController.getGameTypes);

// Protected routes
router.use(authenticate);

// Save game state
router.post("/save", gameController.saveGame);

// Load game state for specific game type
router.get("/load/:gameType", gameController.loadGame);

// Get user's all saved games
router.get("/my-games", gameController.getUserGames);

// Admin only routes
router.get("/states", requireAdmin, gameController.getAllGameStates);
router.delete("/state/:id", requireAdmin, gameController.deleteGameState);

export default router;
