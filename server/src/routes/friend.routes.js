import express from "express";
import * as friendController from "../controllers/friendController.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get user's friends
router.get("/", friendController.getFriends);

// Get pending requests
router.get("/requests", friendController.getPendingRequests);

// Send friend request
router.post("/request", friendController.sendFriendRequest);

// Accept friend request
router.put("/:id/accept", friendController.acceptFriendRequest);

// Remove friend or reject request
router.delete("/:id", friendController.removeFriend);

export default router;
