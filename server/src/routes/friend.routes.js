import express from "express";
import * as friendController from "../controllers/friendController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @openapi
 * /friends:
 *   get:
 *     summary: Get user's friends
 *     description: Retrieve the authenticated user's friend list
 *     tags:
 *       - Friends
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Friends retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 friends:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Friendship'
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
router.get("/", friendController.getFriends);

/**
 * @openapi
 * /friends/user/{id}:
 *   get:
 *     summary: Get another user's friends
 *     description: Retrieve friend list of another user (subject to privacy settings)
 *     tags:
 *       - Friends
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
 *         description: Friends retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 friends:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Friendship'
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/user/:id", friendController.getUserFriends);

/**
 * @openapi
 * /friends/requests:
 *   get:
 *     summary: Get pending friend requests
 *     description: Retrieve all pending friend requests for the authenticated user
 *     tags:
 *       - Friends
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Friend requests retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 requests:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/FriendRequest'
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
router.get("/requests", friendController.getPendingRequests);

/**
 * @openapi
 * /friends/request:
 *   post:
 *     summary: Send friend request
 *     description: Send a friend request to another user
 *     tags:
 *       - Friends
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendFriendRequestPayload'
 *     responses:
 *       201:
 *         description: Friend request sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessWithId'
 *       400:
 *         description: Invalid input or request already exists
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
router.post("/request", friendController.sendFriendRequest);

/**
 * @openapi
 * /friends/{id}/accept:
 *   put:
 *     summary: Accept friend request
 *     description: Accept a pending friend request
 *     tags:
 *       - Friends
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Friendship ID
 *     responses:
 *       200:
 *         description: Friend request accepted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Friend request accepted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Friend request not found
 *       500:
 *         description: Server error
 */
router.put("/:id/accept", friendController.acceptFriendRequest);

/**
 * @openapi
 * /friends/{id}:
 *   delete:
 *     summary: Remove friend or reject request
 *     description: Remove an existing friend or reject a pending friend request
 *     tags:
 *       - Friends
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Friendship ID
 *     responses:
 *       200:
 *         description: Friend removed or request rejected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Friend removed successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Friendship not found
 *       500:
 *         description: Server error
 */
router.delete("/:id", friendController.removeFriend);

export default router;
