import express from "express";
import * as userController from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";
import { requireAdmin } from "../middleware/admin.js";

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Admin only - get all users
router.get("/", requireAdmin, userController.getAllUsers);

// Get user by ID
router.get("/:id", userController.getUserById);

// Get user stats
router.get("/:id/stats", userController.getUserStats);

// Update user
router.put("/:id", userController.updateUser);

// Admin only - toggle user status
router.put("/:id/status", requireAdmin, userController.toggleUserStatus);

// Admin only - delete user
router.delete("/:id", requireAdmin, userController.deleteUser);

export default router;
