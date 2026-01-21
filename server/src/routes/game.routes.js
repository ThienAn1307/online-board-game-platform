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
 *                     $ref: '#/components/schemas/Game'
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/types", gameController.getGameTypes);

/**
 * @openapi
 * /games/{id}:
 *   get:
 *     summary: Get game details with ratings and reviews
 *     description: Retrieve complete game information including rating statistics and paginated reviews
 *     tags:
 *       - Games
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Game ID
 *         example: 1
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for reviews
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Reviews per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [newest, oldest, highest, lowest]
 *           default: newest
 *         description: Sort order for reviews
 *     responses:
 *       200:
 *         description: Game details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 game:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 1
 *                     name:
 *                       type: string
 *                       example: Connect 5
 *                     type:
 *                       type: string
 *                       example: connect5
 *                     category:
 *                       type: string
 *                       example: Strategy
 *                     description:
 *                       type: string
 *                       example: Classic five-in-a-row strategy game
 *                     icon_url:
 *                       type: string
 *                       example: https://example.com/icons/connect5.png
 *                     is_active:
 *                       type: boolean
 *                       example: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *                 rating:
 *                   type: object
 *                   properties:
 *                     average_rating:
 *                       type: number
 *                       example: 4.35
 *                     total_reviews:
 *                       type: integer
 *                       example: 142
 *                     rating_distribution:
 *                       type: object
 *                       properties:
 *                         1:
 *                           type: integer
 *                           example: 5
 *                         2:
 *                           type: integer
 *                           example: 8
 *                         3:
 *                           type: integer
 *                           example: 15
 *                         4:
 *                           type: integer
 *                           example: 45
 *                         5:
 *                           type: integer
 *                           example: 69
 *                     recommended_percentage:
 *                       type: number
 *                       example: 85.5
 *                 reviews:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           user_id:
 *                             type: integer
 *                           rating:
 *                             type: integer
 *                           title:
 *                             type: string
 *                           comment:
 *                             type: string
 *                           playtime_hours:
 *                             type: number
 *                           is_recommended:
 *                             type: boolean
 *                           created_at:
 *                             type: string
 *                             format: date-time
 *                           user:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: integer
 *                               username:
 *                                 type: string
 *                               display_name:
 *                                 type: string
 *                               avatar_url:
 *                                 type: string
 *                           reply_count:
 *                             type: integer
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 142
 *                         total_pages:
 *                           type: integer
 *                           example: 15
 *       404:
 *         description: Game not found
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
router.get("/:id", gameController.getGameById);

/**
 * @openapi
 * /games/{gameId}/reviews:
 *   get:
 *     summary: Get all reviews for a game
 *     description: Retrieve paginated list of reviews for a specific game with sorting options
 *     tags:
 *       - Game Reviews
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Reviews per page
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, oldest, highest, lowest, helpful]
 *           default: newest
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reviews:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       game_id:
 *                         type: integer
 *                         example: 1
 *                       user_id:
 *                         type: integer
 *                         example: 5
 *                       username:
 *                         type: string
 *                         example: player123
 *                       display_name:
 *                         type: string
 *                         example: Pro Player
 *                       rating:
 *                         type: integer
 *                         minimum: 1
 *                         maximum: 5
 *                         example: 4
 *                       title:
 *                         type: string
 *                         example: Great game!
 *                       comment:
 *                         type: string
 *                         example: Really enjoyed this game. Highly recommended!
 *                       playtime_hours:
 *                         type: number
 *                         example: 25.5
 *                       is_recommended:
 *                         type: boolean
 *                         example: true
 *                       helpful_count:
 *                         type: integer
 *                         example: 12
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 45
 *                     total_pages:
 *                       type: integer
 *                       example: 5
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:gameId/reviews", reviewController.getGameReviews);

/**
 * @openapi
 * /games/{gameId}/rating:
 *   get:
 *     summary: Get game rating summary
 *     description: Retrieve rating statistics and distribution for a game
 *     tags:
 *       - Game Reviews
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *     responses:
 *       200:
 *         description: Rating summary retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 average_rating:
 *                   type: number
 *                   format: float
 *                   description: Average rating (1-5)
 *                   example: 4.25
 *                 total_reviews:
 *                   type: integer
 *                   description: Total number of reviews
 *                   example: 120
 *                 rating_distribution:
 *                   type: object
 *                   description: Count of reviews by rating
 *                   properties:
 *                     "1":
 *                       type: integer
 *                       example: 5
 *                     "2":
 *                       type: integer
 *                       example: 8
 *                     "3":
 *                       type: integer
 *                       example: 15
 *                     "4":
 *                       type: integer
 *                       example: 42
 *                     "5":
 *                       type: integer
 *                       example: 50
 *                 recommended_percentage:
 *                   type: number
 *                   format: float
 *                   description: Percentage of users who recommend
 *                   example: 85.5
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get("/:gameId/rating", reviewController.getGameRating);

// Protected routes
router.use(authenticate);

/**
 * @openapi
 * /games/{gameId}/reviews:
 *   post:
 *     summary: Create a review for a game
 *     description: Submit a new review for a game. Users can only have one review per game.
 *     tags:
 *       - Game Reviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Rating from 1 to 5 stars
 *                 example: 4
 *               title:
 *                 type: string
 *                 maxLength: 200
 *                 description: Review title
 *                 example: Excellent strategic gameplay
 *               comment:
 *                 type: string
 *                 description: Detailed review comment
 *                 example: This game offers deep strategy and replayability. The mechanics are well-balanced.
 *               playtime_hours:
 *                 type: number
 *                 minimum: 0
 *                 description: Hours played
 *                 example: 25.5
 *               is_recommended:
 *                 type: boolean
 *                 description: Whether user recommends the game
 *                 example: true
 *     responses:
 *       201:
 *         description: Review created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Review created successfully
 *                 review:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 15
 *                     game_id:
 *                       type: integer
 *                       example: 1
 *                     user_id:
 *                       type: integer
 *                       example: 5
 *                     rating:
 *                       type: integer
 *                       example: 4
 *                     title:
 *                       type: string
 *                       example: Excellent strategic gameplay
 *                     comment:
 *                       type: string
 *                     playtime_hours:
 *                       type: number
 *                       example: 25.5
 *                     is_recommended:
 *                       type: boolean
 *                       example: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Invalid input or user already reviewed this game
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
router.post("/:gameId/reviews", reviewController.createReview);

/**
 * @openapi
 * /games/{gameId}/reviews/me:
 *   get:
 *     summary: Get current user's review
 *     description: Retrieve the authenticated user's review for a specific game
 *     tags:
 *       - Game Reviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *     responses:
 *       200:
 *         description: Review retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 review:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                       example: 15
 *                     game_id:
 *                       type: integer
 *                       example: 1
 *                     user_id:
 *                       type: integer
 *                       example: 5
 *                     rating:
 *                       type: integer
 *                       example: 4
 *                     title:
 *                       type: string
 *                       example: Great game!
 *                     comment:
 *                       type: string
 *                     playtime_hours:
 *                       type: number
 *                       example: 25.5
 *                     is_recommended:
 *                       type: boolean
 *                       example: true
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: No review found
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
router.get("/:gameId/reviews/me", reviewController.getUserReview);

/**
 * @openapi
 * /games/{gameId}/reviews:
 *   put:
 *     summary: Update user's review
 *     description: Update the authenticated user's existing review for a game
 *     tags:
 *       - Game Reviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *                 description: Updated rating
 *                 example: 5
 *               title:
 *                 type: string
 *                 maxLength: 200
 *                 description: Updated title
 *                 example: Amazing game!
 *               comment:
 *                 type: string
 *                 description: Updated comment
 *               playtime_hours:
 *                 type: number
 *                 minimum: 0
 *                 description: Updated playtime
 *                 example: 50.0
 *               is_recommended:
 *                 type: boolean
 *                 description: Updated recommendation
 *                 example: true
 *     responses:
 *       200:
 *         description: Review updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Review updated successfully
 *                 review:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     game_id:
 *                       type: integer
 *                     rating:
 *                       type: integer
 *                     title:
 *                       type: string
 *                     comment:
 *                       type: string
 *                     playtime_hours:
 *                       type: number
 *                     is_recommended:
 *                       type: boolean
 *                     updated_at:
 *                       type: string
 *                       format: date-time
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
 *       404:
 *         description: Review not found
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
router.put("/:gameId/reviews", reviewController.updateReview);

/**
 * @openapi
 * /games/{gameId}/reviews:
 *   delete:
 *     summary: Delete user's review
 *     description: Delete the authenticated user's review for a game
 *     tags:
 *       - Game Reviews
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *             - type: string
 *         description: Game ID or Game Type (e.g., 'gomoku5')
 *         example: 'gomoku5'
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Review deleted successfully
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       404:
 *         description: Review not found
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
