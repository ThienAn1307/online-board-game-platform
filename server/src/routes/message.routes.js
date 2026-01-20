import express from "express";
import * as messageController from "../controllers/messageController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * @openapi
 * /messages:
 *   get:
 *     summary: Get user's messages (inbox)
 *     description: Retrieve all messages for the authenticated user
 *     tags:
 *       - Messages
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
 *         description: Number of messages per page
 *     responses:
 *       200:
 *         description: Messages retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 messages:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Message'
 *                 total:
 *                   type: integer
 *                   example: 50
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
router.get("/", messageController.getMessages);

/**
 * @openapi
 * /messages/conversation/{otherUserId}:
 *   get:
 *     summary: Get conversation with another user
 *     description: Retrieve all messages in a conversation with a specific user
 *     tags:
 *       - Messages
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: otherUserId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID of the other user in the conversation
 *     responses:
 *       200:
 *         description: Conversation retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 messages:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       message_id:
 *                         type: integer
 *                         example: 1
 *                       from_user_id:
 *                         type: integer
 *                         example: 5
 *                       to_user_id:
 *                         type: integer
 *                         example: 1
 *                       content:
 *                         type: string
 *                         example: Hey, want to play a game?
 *                       is_read:
 *                         type: boolean
 *                         example: true
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get("/conversation/:otherUserId", messageController.getConversation);

/**
 * @openapi
 * /messages/conversation:
 *   post:
 *     summary: Create or get a conversation
 *     description: Create a lightweight conversation between the authenticated user and another participant. Returns a stable conversation id and participant info.
 *     tags:
 *       - Messages
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - participant_id
 *             properties:
 *               participant_id:
 *                 type: integer
 *                 description: ID of the other user to start a conversation with
 *     responses:
 *       201:
 *         description: Conversation created or returned successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 conversation_id:
 *                   type: string
 *                   example: "1-5"
 *                 participants:
 *                   type: array
 *                   items:
 *                     type: integer
 *                 participant:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Invalid input (e.g. missing participant_id or attempting to create with self)
 *       401:
 *         description: Unauthorized - missing or invalid token
 *       404:
 *         description: Participant user not found
 */
router.post("/conversation", messageController.createConversation);

/**
 * @openapi
 * /messages:
 *   post:
 *     summary: Send message
 *     description: Send a message to another user
 *     tags:
 *       - Messages
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendMessageRequest'
 *     responses:
 *       201:
 *         description: Message sent successfully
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
 *       404:
 *         description: Recipient user not found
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
router.post("/", messageController.sendMessage);

/**
 * @openapi
 * /messages/{id}/read:
 *   put:
 *     summary: Mark message as read
 *     description: Mark a specific message as read
 *     tags:
 *       - Messages
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Message ID
 *     responses:
 *       200:
 *         description: Message marked as read
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Message marked as read
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Message not found
 *       500:
 *         description: Server error
 */
router.put("/:id/read", messageController.markAsRead);

/**
 * @openapi
 * /messages/{id}:
 *   delete:
 *     summary: Delete message
 *     description: Delete a specific message
 *     tags:
 *       - Messages
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Message ID
 *     responses:
 *       200:
 *         description: Message deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Message deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Message not found
 *       500:
 *         description: Server error
 */
router.delete("/:id", messageController.deleteMessage);

export default router;
