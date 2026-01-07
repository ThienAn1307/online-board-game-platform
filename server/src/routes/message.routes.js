import express from "express";
import * as messageController from "../controllers/messageController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get user's messages (inbox)
router.get("/", messageController.getMessages);

// Get conversation with another user
router.get("/conversation/:otherUserId", messageController.getConversation);

// Send message
router.post("/", messageController.sendMessage);

// Mark message as read
router.put("/:id/read", messageController.markAsRead);

// Delete message
router.delete("/:id", messageController.deleteMessage);

export default router;
