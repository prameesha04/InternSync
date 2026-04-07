import express from "express";
import { protect } from "../middleware/auth.js";
import { getAnalytics, getLeaderboard, getNotifications } from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/analytics", protect, getAnalytics);
router.get("/leaderboard", protect, getLeaderboard);
router.get("/notifications", protect, getNotifications);

export default router;
