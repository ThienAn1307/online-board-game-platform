import express from "express";
import * as adminController from "../controllers/adminController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication and admin privileges
router.use(authenticate);
router.use(requireAdmin);

/**
 * @openapi
 * /admin/stats:
 *   get:
 *     summary: Get comprehensive system statistics with time filtering (Admin only)
 *     description: |
 *       Retrieve comprehensive system statistics including:
 *       - User and score statistics (filtered by time period)
 *       - Recent users
 *       - Hot games (top 10 by active players in period)
 *       - Best-rated games (top 10 by average rating in period)
 *       - All games with interaction metrics (plays, favorites, reviews, ratings in period)
 *       
 *       **Time Periods:**
 *       - `week`: Last 7 days
 *       - `month`: Last 30 days
 *       - `year`: Last 365 days
 *       - `all`: All time (default)
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         required: false
 *         schema:
 *           type: string
 *           enum: [week, month, year, all]
 *           default: all
 *         description: Time period for statistics filtering
 *         example: month
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [week, month, year, all]
 *                       example: month
 *                     label:
 *                       type: string
 *                       example: Tháng này
 *                     start_date:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                       example: 2025-12-17T00:00:00Z
 *                     end_date:
 *                       type: string
 *                       format: date-time
 *                       example: 2026-01-17T00:00:00Z
 *                 stats:
 *                   type: object
 *                   properties:
 *                     total_users:
 *                       type: integer
 *                       description: Total users (all time)
 *                       example: 150
 *                     active_users:
 *                       type: integer
 *                       description: Active users (all time)
 *                       example: 142
 *                     new_users:
 *                       type: integer
 *                       description: New users in selected period
 *                       example: 25
 *                     total_scores:
 *                       type: integer
 *                       description: Scores submitted in selected period
 *                       example: 1250
 *                     games_played:
 *                       type: integer
 *                       description: Distinct games played in selected period
 *                       example: 8
 *                 recent_users:
 *                   type: array
 *                   description: 5 most recently registered users
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       username:
 *                         type: string
 *                       email:
 *                         type: string
 *                       display_name:
 *                         type: string
 *                       is_admin:
 *                         type: boolean
 *                       is_active:
 *                         type: boolean
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                 hot_games:
 *                   type: array
 *                   description: Top 10 games by active players in selected period
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 1
 *                       name:
 *                         type: string
 *                         example: Chess
 *                       type:
 *                         type: string
 *                         example: chess
 *                       category:
 *                         type: string
 *                         example: Strategy
 *                       icon_url:
 *                         type: string
 *                         nullable: true
 *                       active_players:
 *                         type: integer
 *                         description: Number of players in period
 *                         example: 45
 *                 best_rated_games:
 *                   type: array
 *                   description: Top 10 games by average rating in selected period (minimum 1 review)
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                         example: 2
 *                       name:
 *                         type: string
 *                         example: Connect 5
 *                       type:
 *                         type: string
 *                         example: connect5
 *                       category:
 *                         type: string
 *                         example: Strategy
 *                       icon_url:
 *                         type: string
 *                         nullable: true
 *                       avg_rating:
 *                         type: number
 *                         format: float
 *                         description: Average rating (1-5) in period
 *                         example: 4.75
 *                       review_count:
 *                         type: integer
 *                         description: Total number of reviews in period
 *                         example: 45
 *                 games_with_interactions:
 *                   type: array
 *                   description: All games with complete interaction statistics in selected period
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       type:
 *                         type: string
 *                       category:
 *                         type: string
 *                       icon_url:
 *                         type: string
 *                         nullable: true
 *                       is_active:
 *                         type: boolean
 *                       interactions:
 *                         type: object
 *                         properties:
 *                           play_count:
 *                             type: integer
 *                             description: Total plays in period
 *                             example: 125
 *                           favorite_count:
 *                             type: integer
 *                             description: Users who favorited in period
 *                             example: 18
 *                           review_count:
 *                             type: integer
 *                             description: Reviews submitted in period
 *                             example: 12
 *                           avg_rating:
 *                             type: number
 *                             format: float
 *                             description: Average rating in period (0 if no reviews)
 *                             example: 4.2
 *       400:
 *         description: Invalid period parameter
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
router.get("/stats", adminController.getStats);

/**
 * @openapi
 * /admin/stats/timeseries:
 *   get:
 *     summary: Get time-series statistics for charts (Admin only)
 *     description: |
 *       Retrieve time-series data for creating charts and graphs.
 *       Data is grouped by day or month depending on the period selected.
 *       
 *       **Time Periods:**
 *       - `week`: Last 7 days (grouped by day)
 *       - `month`: Last 30 days (grouped by day)
 *       - `year`: Last 365 days (grouped by month)
 *       - `all`: All time (grouped by month)
 *       
 *       **Metrics:**
 *       - `users`: New user registrations over time
 *       - `scores`: Game scores submitted over time
 *       - `games`: Distinct games played over time
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         required: false
 *         schema:
 *           type: string
 *           enum: [week, month, year, all]
 *           default: month
 *         description: Time period for statistics
 *         example: month
 *       - in: query
 *         name: metric
 *         required: false
 *         schema:
 *           type: string
 *           enum: [users, scores, games]
 *           default: users
 *         description: Metric to track over time
 *         example: users
 *     responses:
 *       200:
 *         description: Time-series data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 period:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [week, month, year, all]
 *                       example: month
 *                     label:
 *                       type: string
 *                       example: Tháng này
 *                     start_date:
 *                       type: string
 *                       format: date-time
 *                       nullable: true
 *                     end_date:
 *                       type: string
 *                       format: date-time
 *                 metric:
 *                   type: string
 *                   enum: [users, scores, games]
 *                   example: users
 *                 group_by:
 *                   type: string
 *                   enum: [day, month]
 *                   example: day
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         description: Date in YYYY-MM-DD or YYYY-MM format
 *                         example: "2026-01-15"
 *                       count:
 *                         type: integer
 *                         description: Count for this time period
 *                         example: 12
 *       400:
 *         description: Invalid parameters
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
router.get("/stats/timeseries", adminController.getTimeSeriesStats);

/**
 * @openapi
 * /admin/settings:
 *   get:
 *     summary: Get all system settings (Admin only)
 *     description: Retrieve all system-wide settings and game configurations
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Settings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 settings:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Setting'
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
router.get("/settings", adminController.getSettings);

/**
 * @openapi
 * /admin/settings:
 *   put:
 *     summary: Update system settings (Admin only)
 *     description: Update one or more system-wide settings
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - key
 *               - value
 *             properties:
 *               key:
 *                 type: string
 *                 example: game_gomoku_enabled
 *               value:
 *                 description: Setting value (can be any type)
 *                 oneOf:
 *                   - type: boolean
 *                   - type: string
 *                   - type: number
 *                   - type: object
 *                 example: true
 *     responses:
 *       200:
 *         description: Settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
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
router.put("/settings", adminController.updateSettings);

/**
 * @openapi
 * /admin/game/{gameType}/toggle:
 *   put:
 *     summary: Toggle game enabled/disabled (Admin only)
 *     description: Enable or disable a specific game type
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game to toggle
 *         example: chess
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_enabled
 *             properties:
 *               is_enabled:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Game status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Success'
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
 *       403:
 *         description: Forbidden - Admin access required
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
router.put("/game/:gameType/toggle", adminController.toggleGame);

/**
 * @openapi
 * /admin/game/{gameType}/settings:
 *   put:
 *     summary: Update game-specific settings (Admin only)
 *     description: Update configuration settings for a specific game type
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game to update settings for
 *         example: chess
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               settings:
 *                 type: object
 *                 description: Game-specific configuration (JSON)
 *                 example: { "time_limit": 600, "difficulty": "medium" }
 *     responses:
 *       200:
 *         description: Game settings updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Game settings updated successfully
 *                 game_type:
 *                   type: string
 *                   example: chess
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Game type not found
 *       500:
 *         description: Server error
 */
router.put("/game/:gameType/settings", adminController.updateGameSettings);

/**
 * @openapi
 * /admin/game/{gameType}/settings:
 *   get:
 *     summary: Get game-specific settings (Admin only)
 *     description: Retrieve configuration settings for a specific game type
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game to get settings for
 *         example: connect5
 *     responses:
 *       200:
 *         description: Game settings retrieved successfully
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
 *                     name:
 *                       type: string
 *                     type:
 *                       type: string
 *                     is_active:
 *                       type: boolean
 *                 settings:
 *                   type: object
 *                 default_board_size:
 *                   type: object
 *                   properties:
 *                     width:
 *                       type: integer
 *                     height:
 *                       type: integer
 *       404:
 *         description: Game not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get("/game/:gameType/settings", adminController.getGameSettings);

/**
 * @openapi
 * /admin/game/{gameType}:
 *   put:
 *     summary: Update game information (Admin only)
 *     description: Update game name, description, and category
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gameType
 *         required: true
 *         schema:
 *           type: string
 *         description: Type of game to update
 *         example: connect5
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Connect Five
 *               description:
 *                 type: string
 *                 example: Classic strategy game
 *               category:
 *                 type: string
 *                 example: Strategy
 *     responses:
 *       200:
 *         description: Game information updated successfully
 *       404:
 *         description: Game not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.put("/game/:gameType", adminController.updateGameInfo);

// ========== User Management Routes ==========

/**
 * @openapi
 * /admin/users:
 *   get:
 *     summary: Get all users with filtering (Admin only)
 *     description: Retrieve paginated list of users with optional search and filters
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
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
 *           default: 20
 *         description: Items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by username, email, or display_name
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *       - in: query
 *         name: is_admin
 *         schema:
 *           type: boolean
 *         description: Filter by admin role
 *       - in: query
 *         name: sort_by
 *         schema:
 *           type: string
 *           default: created_at
 *         description: Field to sort by
 *       - in: query
 *         name: sort_order
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       username:
 *                         type: string
 *                       email:
 *                         type: string
 *                       display_name:
 *                         type: string
 *                       avatar_url:
 *                         type: string
 *                       is_admin:
 *                         type: boolean
 *                       is_active:
 *                         type: boolean
 *                       created_at:
 *                         type: string
 *                       stats:
 *                         type: object
 *                         properties:
 *                           games_played:
 *                             type: integer
 *                           total_score:
 *                             type: integer
 *                           achievements:
 *                             type: integer
 *                           friends:
 *                             type: integer
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     total_pages:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       500:
 *         description: Server error
 */
router.get("/users", adminController.getAllUsers);

/**
 * @openapi
 * /admin/users/{id}:
 *   get:
 *     summary: Get user details by ID (Admin only)
 *     description: Retrieve detailed information about a specific user
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     responses:
 *       200:
 *         description: User details retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     username:
 *                       type: string
 *                     email:
 *                       type: string
 *                     display_name:
 *                       type: string
 *                     bio:
 *                       type: string
 *                     avatar_url:
 *                       type: string
 *                     location:
 *                       type: string
 *                     phone:
 *                       type: string
 *                     birth_date:
 *                       type: string
 *                     is_admin:
 *                       type: boolean
 *                     is_active:
 *                       type: boolean
 *                     created_at:
 *                       type: string
 *                 stats:
 *                   type: object
 *                   properties:
 *                     games_played:
 *                       type: integer
 *                     total_score:
 *                       type: integer
 *                     achievements:
 *                       type: integer
 *                     friends:
 *                       type: integer
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/users/:id", adminController.getUserById);

/**
 * @openapi
 * /admin/users/{id}:
 *   put:
 *     summary: Update user information (Admin only)
 *     description: Update user profile information
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               display_name:
 *                 type: string
 *                 example: Updated Name
 *               bio:
 *                 type: string
 *                 example: Updated bio
 *               location:
 *                 type: string
 *                 example: Hanoi
 *               phone:
 *                 type: string
 *                 example: +84912345678
 *               birth_date:
 *                 type: string
 *                 format: date
 *                 example: 1995-05-15
 *               avatar_url:
 *                 type: string
 *                 example: https://example.com/avatar.jpg
 *     responses:
 *       200:
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put("/users/:id", adminController.updateUser);

/**
 * @openapi
 * /admin/users/{id}/toggle-active:
 *   put:
 *     summary: Toggle user active status (Admin only)
 *     description: Activate or deactivate a user account
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_active
 *             properties:
 *               is_active:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: User status toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put("/users/:id/toggle-active", adminController.toggleUserActive);

/**
 * @openapi
 * /admin/users/{id}/change-role:
 *   put:
 *     summary: Change user admin role (Admin only)
 *     description: Promote or demote a user to/from admin role
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - is_admin
 *             properties:
 *               is_admin:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: User role changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 user:
 *                   type: object
 *       400:
 *         description: Invalid input or cannot demote yourself
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put("/users/:id/change-role", adminController.changeUserRole);

/**
 * @openapi
 * /admin/users/{id}:
 *   delete:
 *     summary: Delete user permanently (Admin only)
 *     description: Permanently delete a user and all related data
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - confirm
 *             properties:
 *               confirm:
 *                 type: boolean
 *                 example: true
 *                 description: Must be true to confirm deletion
 *     responses:
 *       200:
 *         description: User deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 deleted_user_id:
 *                   type: integer
 *       400:
 *         description: Invalid input or cannot delete yourself
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.delete("/users/:id", adminController.deleteUser);

// ========== Review Management Routes ==========

/**
 * @openapi
 * /admin/reviews:
 *   get:
 *     summary: Get all reviews with filters (Admin only)
 *     description: Retrieve paginated list of reviews with optional search and filters
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: game_id
 *         schema:
 *           type: integer
 *         description: Filter by game ID
 *       - in: query
 *         name: rating
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 5
 *         description: Filter by rating
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in comments, titles, usernames, game names
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [newest, oldest, highest, lowest]
 *           default: newest
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get("/reviews", adminController.getAllReviews);

/**
 * @openapi
 * /admin/reviews/stats:
 *   get:
 *     summary: Get review statistics (Admin only)
 *     description: Retrieve statistics about reviews
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_reviews:
 *                   type: integer
 *                 average_rating:
 *                   type: number
 *                 reviews_this_week:
 *                   type: integer
 *                 top_reviewed_games:
 *                   type: array
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
router.get("/reviews/stats", adminController.getReviewStats);

/**
 * @openapi
 * /admin/reviews/{id}:
 *   delete:
 *     summary: Delete a review (Admin only)
 *     description: Permanently delete a review
 *     tags:
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Review ID to delete
 *     responses:
 *       200:
 *         description: Review deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 *       404:
 *         description: Review not found
 */
router.delete("/reviews/:id", adminController.deleteReviewAdmin);

export default router;
