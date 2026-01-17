import express from "express";
import * as gameController from "../controllers/gameController.js";
import * as reviewController from "../controllers/reviewController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

/**
 * @openapi
 * /games/types:
 *   get:
 *     summary: Get available game types
 *     description: Retrieve a list of all available game types in the platform
 *     tags:
 *       - Games
 *     responses:
 *       200:
 *         description: Game types retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 gameTypes:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/GameType'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/types", gameController.getGameTypes);

// Public review routes
router.get("/:gameId/reviews", reviewController.getGameReviews);
router.get("/:gameId/rating", reviewController.getGameRating);

// Protected routes
router.use(authenticate);

// Review management routes (authenticated)
router.post("/:gameId/reviews", reviewController.createReview);
router.get("/:gameId/reviews/me", reviewController.getUserReview);
router.put("/:gameId/reviews", reviewController.updateReview);
router.delete("/:gameId/reviews", reviewController.deleteReview);

/**
 * @openapi
 * /games/save:
 *   post:
 *     summary: Save game state
 *     description: Save the current game state for the authenticated user
 *     tags:
 *       - Games
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SaveGameRequest'
 *     responses:
 *       201:
 *         description: Game state saved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessWithId'
 *       400:
 *         description: Invalid input
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/save", gameController.saveGame);

/**
 * @openapi
 * /games/load/{gameType}:
 *   get:
 *     summary: Load game state
 *     description: Load the most recent saved game state for a specific game type
 *     tags:
 *       - Games
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game to load
 *         example: chess
 *     responses:
 *       200:
 *         description: Game state loaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GameState'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No saved game found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/load/:gameType", gameController.loadGame);

/**
 * @openapi
 * /games/my-games:
 *   get:
 *     summary: Get user's saved games
 *     description: Retrieve all saved games for the authenticated user
 *     tags:
 *       - Games
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Saved games retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 games:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SavedGameItem'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/my-games", gameController.getUserGames);

/**
 * @openapi
 * /games/states:
 *   get:
 *     summary: Get all game states (Admin only)
 *     description: Retrieve all saved game states across all users. Requires admin privileges.
 *     tags:
 *       - Games
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of states per page
 *       - in: query
 *         name: game_type
 *         schema:
 *           type: string
 *         description: Filter by game type
 *     responses:
 *       200:
 *         description: Game states retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - type: object
 *                   properties:
 *                     states:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/GameState'
 *                 - $ref: '#/components/schemas/Pagination'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/states", requireAdmin, gameController.getAllGameStates);

/**
 * @openapi
 * /games/state/{id}:
 *   delete:
 *     summary: Delete game state (Admin only)
 *     description: Delete a specific game state. Requires admin privileges.
 *     tags:
 *       - Games
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Game state ID
 *     responses:
 *       200:
 *         description: Game state deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Admin access required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Game state not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.delete("/state/:id", requireAdmin, gameController.deleteGameState);

export default router;
