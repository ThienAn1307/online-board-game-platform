import express from "express";
import * as userController from "../controllers/userController.js";
import * as achievementController from "../controllers/achievementController.js";
import * as rankingController from "../controllers/rankingController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Public (authenticated) user search used by client-side search (not admin only)
/**
 * @openapi
 * /users/search:
 *   get:
 *     summary: Search users
 *     description: Search for users by username, display name, or email. Authenticated endpoint used by client-side search.
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term (username, display_name or email). Alias `q` is supported.
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Alternate query parameter for search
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
 *         description: Number of users per page
 *     responses:
 *       200:
 *         description: Users matching the search term
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     pages:
 *                       type: integer
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       500:
 *         description: Server error
 */
router.get("/search", userController.searchUsersPublic);

/**
 * @openapi
 * /users:
 *   get:
 *     summary: Get all users (Admin only)
 *     description: Retrieve a list of all users in the system. Requires admin privileges.
 *     tags:
 *       - Users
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
 *           default: 10
 *         description: Number of users per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by username or email
 *     responses:
 *       200:
 *         description: List of users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - type: object
 *                   properties:
 *                     users:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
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
router.get("/", requireAdmin, userController.getAllUsers);

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Get user by ID
 *     description: Retrieve detailed information about a specific user
 *     tags:
 *       - Users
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
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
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
router.get("/:id", userController.getUserById);

/**
 * @openapi
 * /users/{id}/stats:
 *   get:
 *     summary: Get user statistics
 *     description: Retrieve gaming statistics for a specific user
 *     tags:
 *       - Users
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
 *         description: User statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserStats'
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
router.get("/:id/stats", userController.getUserStats);

/**
 * @openapi
 * /users/{id}:
 *   put:
 *     summary: Update user
 *     description: Update user profile information. Users can only update their own profile unless they are admin.
 *     tags:
 *       - Users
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
 *                 maxLength: 100
 *                 example: John Smith
 *               avatar_url:
 *                 type: string
 *                 example: https://example.com/avatar.jpg
 *               bio:
 *                 type: string
 *                 maxLength: 500
 *                 example: Gamer since 1990
 *               location:
 *                 type: string
 *                 example: Ho Chi Minh City
 *               phone:
 *                 type: string
 *                 example: +84987654321
 *               birth_date:
 *                 type: string
 *                 format: date
 *                 example: 1995-01-01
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
 *                   example: User updated successfully
 *                 user:
 *                   $ref: '#/components/schemas/User'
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
 *         description: Forbidden - Cannot update other user's profile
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
router.put("/:id", userController.updateUser);

/**
 * @openapi
 * /users/{id}/status:
 *   put:
 *     summary: Toggle user status (Admin only)
 *     description: Activate or deactivate a user account. Requires admin privileges.
 *     tags:
 *       - Users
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
 *         description: User status updated successfully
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
router.put("/:id/status", requireAdmin, userController.toggleUserStatus);

/**
 * @openapi
 * /users/{id}:
 *   delete:
 *     summary: Delete user (Admin only)
 *     description: Permanently delete a user account. Requires admin privileges.
 *     tags:
 *       - Users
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
 *         description: User deleted successfully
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
router.delete("/:id", requireAdmin, userController.deleteUser);

/**
 * @openapi
 * /users/{id}/change-password:
 *   post:
 *     summary: Change user password
 *     description: Change password for the authenticated user. Requires old password verification.
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID (must be authenticated user's ID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - old_password
 *               - new_password
 *               - confirm_password
 *             properties:
 *               old_password:
 *                 type: string
 *                 example: oldpass123!
 *               new_password:
 *                 type: string
 *                 minLength: 6
 *                 example: newpass456!
 *                 description: Must be at least 6 characters with special character
 *               confirm_password:
 *                 type: string
 *                 example: newpass456!
 *     responses:
 *       200:
 *         description: Password changed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Password changed successfully
 *       400:
 *         description: Invalid input or passwords don't match
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Current password is incorrect
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Can only change own password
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
 */
router.post("/:id/change-password", userController.changePassword);

/**
 * @openapi
 * /users/{id}/request-email-change:
 *   post:
 *     summary: Request email change
 *     description: Request to change user email. Sends OTP to new email address.
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID (must be authenticated user's ID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - new_email
 *               - password
 *             properties:
 *               new_email:
 *                 type: string
 *                 format: email
 *                 example: newemail@example.com
 *                 description: New email address to change to
 *               password:
 *                 type: string
 *                 example: currentpassword123!
 *                 description: Current password for identity verification
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: OTP sent to new email address. Please check your email.
 *                 expires_in_minutes:
 *                   type: integer
 *                   example: 15
 *       400:
 *         description: Invalid input or email already in use
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Incorrect password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - Can only change own email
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
 */
router.post("/:id/request-email-change", userController.requestEmailChange);

/**
 * @openapi
 * /users/{id}/verify-email-change:
 *   post:
 *     summary: Verify email change with OTP
 *     description: Verify OTP code and complete email change process.
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID (must be authenticated user's ID)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - otp_code
 *             properties:
 *               otp_code:
 *                 type: string
 *                 example: "123456"
 *                 description: 6-digit OTP code sent to new email
 *     responses:
 *       200:
 *         description: Email updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Email updated successfully
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid or expired OTP
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       403:
 *         description: Forbidden - OTP does not belong to user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post("/:id/verify-email-change", userController.verifyEmailChange);

/**
 * @openapi
 * /users/{id}/favorite-games:
 *   get:
 *     summary: Get favorite games
 *     description: Retrieve user's list of favorite games
 *     tags:
 *       - Users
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
 *         description: List of favorite games
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 favorites:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/FavoriteGame'
 *   post:
 *     summary: Add favorite game
 *     description: Add a game to favorites (max 5)
 *     tags:
 *       - Users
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
 *               - game_id
 *             properties:
 *               game_id:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Game added successfully
 *       400:
 *         description: Bad request (e.g. max 5 games reached or already in favorites)
 *       403:
 *         description: Unauthorized
 */
router.get("/:id/favorite-games", userController.getFavoriteGames);
router.post("/:id/favorite-games", userController.addFavoriteGame);

/**
 * @openapi
 * /users/{id}/favorite-games/{gameId}:
 *   delete:
 *     summary: Remove favorite game
 *     description: Remove a game from favorites
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: path
 *         name: gameId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Game ID
 *     responses:
 *       200:
 *         description: Game removed successfully
 *       403:
 *         description: Unauthorized
 */
router.delete("/:id/favorite-games/:gameId", userController.removeFavoriteGame);

/**
 * @openapi
 * /users/{id}/games-playing:
 *   get:
 *     summary: Get current games playing
 *     description: Retrieve list of games user is currently playing (from view)
 *     tags:
 *       - Users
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
 *         description: List of current games
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 games:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CurrentGame'
 */
router.get("/:id/games-playing", userController.getCurrentGames);


/**
 * @openapi
 * /users/{id}/achievements:
 *   get:
 *     summary: Get user achievements
 *     description: Retrieve list of user achievements (respects privacy settings)
 *     tags:
 *       - Users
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
 *         description: List of achievements
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 achievements:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Achievement'
 */
router.get("/:id/achievements", achievementController.getUserAchievements);

/**
 * @openapi
 * /users/{id}/achievements/{achievementId}/hidden:
 *   post:
 *     summary: Hide an achievement
 *     description: Hide a specific achievement from public view (Owner only)
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: path
 *         name: achievementId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Achievement ID
 *     responses:
 *       200:
 *         description: Achievement hidden successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Achievement not found
 *   delete:
 *     summary: Unhide an achievement
 *     description: Make a hidden achievement visible again (Owner only)
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: path
 *         name: achievementId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Achievement ID
 *     responses:
 *       200:
 *         description: Achievement unhidden successfully
 *       403:
 *         description: Unauthorized
 */
router.post("/:id/achievements/:achievementId/hidden", achievementController.hideAchievement);
router.delete("/:id/achievements/:achievementId/hidden", achievementController.unhideAchievement);

/**
 * @openapi
 * /users/{id}/ranking:
 *   get:
 *     summary: Get user ranking
 *     description: Get user ranking with filters (Global, Game, Friends, History)
 *     tags:
 *       - Users
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [global, game, friends, personal]
 *           default: global
 *         description: Ranking type (global=server-wide, game=specific game, friends=among friends, personal=personal records)
 *       - in: query
 *         name: gameType
 *         schema:
 *           type: string
 *         description: Game type (required for type=game)
 *     responses:
 *       200:
 *         description: Ranking data (structure varies by type)
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - type: object
 *                   description: Global ranking response
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                     global_rank:
 *                       type: integer
 *                     elo_rating:
 *                       type: integer
 *                     tier:
 *                       type: string
 *                       enum: [Master, Diamond, Platinum, Gold, Silver, Bronze]
 *                     leaderboard_nearby:
 *                       type: array
 *                       items:
 *                         type: object
 *                 - type: object
 *                   description: Game-specific ranking response
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                     game_type:
 *                       type: string
 *                     game_rank:
 *                       type: integer
 *                     game_rating:
 *                       type: integer
 *                     win_rate:
 *                       type: number
 *                     tier:
 *                       type: string
 *                 - type: object
 *                   description: Friends ranking response
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                     rank_among_friends:
 *                       type: integer
 *                     friend_leaderboard:
 *                       type: array
 *                       items:
 *                         type: object
 *                 - type: object
 *                   description: Personal best records response
 *                   properties:
 *                     user_id:
 *                       type: integer
 *                     total_games_played:
 *                       type: integer
 *                       example: 250
 *                     overall_win_rate:
 *                       type: number
 *                       example: 0.65
 *                     highest_score_ever:
 *                       type: integer
 *                       example: 3500
 *                     current_win_streak:
 *                       type: integer
 *                       example: 5
 *                     best_by_game:
 *                       type: array
 *                       description: Best performance for each game type
 *                       items:
 *                         type: object
 *                         properties:
 *                           game_type:
 *                             type: string
 *                           game_name:
 *                             type: string
 *                           best_score:
 *                             type: integer
 *                           fastest_time:
 *                             type: integer
 *                           games_played:
 *                             type: integer
 *                           avg_score:
 *                             type: integer
 *                     top_10_scores:
 *                       type: array
 *                       description: Top 10 best scores across all games
 *                       items:
 *                         type: object
 *                         properties:
 *                           game_type:
 *                             type: string
 *                           score:
 *                             type: integer
 *                           time_elapsed:
 *                             type: integer
 *                           date:
 *                             type: string
 *                             format: date-time
 *       400:
 *         description: Invalid parameters
 */
router.get("/:id/ranking", rankingController.getUserRanking);

export default router;
