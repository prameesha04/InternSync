import express from "express";
import { protect, requireRole } from "../middleware/auth.js";
import {
  createGoal,
  updateGoal,
  deleteGoal,
  listGoals,
  listMyGoals,
  updateGoalStatus
} from "../controllers/goalController.js";

const router = express.Router();

router.post("/", protect, requireRole("manager"), createGoal);
router.get("/", protect, requireRole("manager"), listGoals);
router.put("/:id", protect, requireRole("manager"), updateGoal);
router.delete("/:id", protect, requireRole("manager"), deleteGoal);

router.get("/my", protect, requireRole("intern"), listMyGoals);
router.patch("/:id/status", protect, requireRole("intern"), updateGoalStatus);

export default router;
