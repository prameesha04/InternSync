import asyncHandler from "express-async-handler";
import Goal from "../models/Goal.js";
import Report from "../models/Report.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { getPreviousWeeks } from "../utils/week.js";

export const getAnalytics = asyncHandler(async (req, res) => {
  const goals = await Goal.find({ createdBy: req.user._id });
  const totalGoals = goals.length;
  const completedGoals = goals.filter((g) => g.status === "completed").length;
  const completionRate = totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

  const weeks = getPreviousWeeks(6);
  const weeklyProgress = [];
  for (const week of weeks) {
    const count = await Report.countDocuments({ week });
    weeklyProgress.push({ week, reports: count });
  }

  res.json({
    completionRate,
    weeklyProgress,
    totalGoals,
    completedGoals
  });
});

export const getLeaderboard = asyncHandler(async (req, res) => {
  const interns = await User.find({ role: "intern" })
    .select("name email profileImage performanceScore streak")
    .sort({ performanceScore: -1, streak: -1 })
    .limit(10);
  res.json(interns);
});

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ internId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(notifications);
});
