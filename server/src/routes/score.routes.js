import express from "express";
import * as scoreController from "../controllers/scoreController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @openapi
 * /scores/leaderboard/{gameType}:
 *   get:
 *     summary: Get leaderboard for specific game
 *     description: Retrieve the top scores for a specific game type
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game
 *         example: chess
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of top scores to retrieve
 *     responses:
 *       200:
 *         description: Leaderboard retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 leaderboard:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/LeaderboardEntry'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Game type not found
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
router.get("/leaderboard/:gameType", scoreController.getLeaderboard);

/**
 * @openapi
 * /scores/friends:
 *   get:
 *     summary: Get friends' scores
 *     description: Retrieve recent scores from the authenticated user's friends
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: game_type
 *         schema:
 *           type: string
 *         description: Filter by game type (optional)
 *         example: chess
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Number of scores to retrieve
 *     responses:
 *       200:
 *         description: Friends' scores retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 scores:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       score_id:
 *                         type: integer
 *                         example: 1
 *                       user_id:
 *                         type: integer
 *                         example: 5
 *                       username:
 *                         type: string
 *                         example: janedoe
 *                       game_type:
 *                         type: string
 *                         example: chess
 *                       score:
 *                         type: integer
 *                         example: 8500
 *                       achieved_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/friends", scoreController.getFriendsScores);

/**
 * @openapi
 * /scores:
 *   post:
 *     summary: Submit new score
 *     description: |
 *       Submit a new score for a completed game.
 *
 *       **Note for Gomoku games (gomoku3, gomoku4, gomoku5):**
 *       The client implements incremental scoring. Each win adds 1 to the user's total score for that variant.
 *       The client fetches the current score via GET /scores/user/:userId and submits the incremented value.
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SubmitScoreRequest'
 *     responses:
 *       201:
 *         description: Score submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SubmitScoreResponse'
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
router.post("/", scoreController.submitScore);

/**
 * @openapi
 * /scores/user/{userId}:
 *   get:
 *     summary: Get user's scores
 *     description: Retrieve all scores for a specific user
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: query
 *         name: game_type
 *         schema:
 *           type: string
 *         description: Filter by game type (optional)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of scores to retrieve
 *     responses:
 *       200:
 *         description: User scores retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 scores:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Score'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: User not found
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
router.get("/user/:userId", scoreController.getUserScores);

/**
 * @openapi
 * /scores/user/{userId}/history:
 *   get:
 *     summary: Get user's match history
 *     description: Retrieve detailed match history for a specific user
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: query
 *         name: game_type
 *         schema:
 *           type: string
 *         description: Filter by game type (optional)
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
 *         description: Number of matches per page
 *     responses:
 *       200:
 *         description: Match history retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 matches:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       score_id:
 *                         type: integer
 *                         example: 1
 *                       game_type:
 *                         type: string
 *                         example: chess
 *                       score:
 *                         type: integer
 *                         example: 8500
 *                       game_data:
 *                         type: object
 *                         description: Additional match data
 *                       achieved_at:
 *                         type: string
 *                         format: date-time
 *                 total:
 *                   type: integer
 *                   example: 100
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/user/:userId/history", scoreController.getMatchHistory);

/**
 * @openapi
 * /scores/stats:
 *   get:
 *     summary: Get score statistics (Admin only)
 *     description: Retrieve comprehensive score statistics across all games and users
 *     tags:
 *       - Scores
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Score statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_scores:
 *                   type: integer
 *                   example: 50000
 *                 average_score:
 *                   type: number
 *                   format: float
 *                   example: 7250.5
 *                 highest_score:
 *                   type: integer
 *                   example: 9999
 *                 by_game_type:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       game_type:
 *                         type: string
 *                         example: chess
 *                       count:
 *                         type: integer
 *                         example: 15000
 *                       avg_score:
 *                         type: number
 *                         format: float
 *                         example: 7500.0
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Server error
 */
router.get("/stats", requireAdmin, scoreController.getScoreStats);

export default router;
