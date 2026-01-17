import express from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import friendRoutes from "./friend.routes.js";
import messageRoutes from "./message.routes.js";
import scoreRoutes from "./score.routes.js";
import gameRoutes from "./game.routes.js";
import achievementRoutes from "./achievement.routes.js";
import adminRoutes from "./admin.routes.js";
import privacyRoutes from "./privacy.routes.js";
import reviewRoutes from "./review.routes.js";

const router = express.Router();

// Mount all routes
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/friends", friendRoutes);
router.use("/messages", messageRoutes);
router.use("/scores", scoreRoutes);
router.use("/games", gameRoutes);
router.use("/achievements", achievementRoutes);
router.use("/admin", adminRoutes);
router.use("/users", privacyRoutes);
router.use("/reviews", reviewRoutes);

// Health check
router.get("/health", (req, res) => {
    res.json({ status: "ok", message: "Server is running" });
});

export default router;
