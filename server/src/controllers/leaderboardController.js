import asyncHandler from "express-async-handler";
import User from "../models/User.js";

export const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await User.aggregate([
    { $match: { role: "intern" } },
    {
      $lookup: {
        from: "goals",
        let: { internId: "$_id" },
        pipeline: [
          { $match: { $expr: { $and: [
            { $eq: ["$assignedTo", "$$internId"] },
            { $eq: ["$status", "completed"] }
          ] } } }
        ],
        as: "completedGoals"
      }
    },
    {
      $lookup: {
        from: "reports",
        let: { internId: "$_id" },
        pipeline: [
          { $match: { $expr: { $and: [
            { $eq: ["$internId", "$$internId"] },
            { $eq: ["$status", "approved"] }
          ] } } }
        ],
        as: "approvedReports"
      }
    },
    {
      $addFields: {
        completedGoalsCount: { $size: "$completedGoals" },
        approvedReportsCount: { $size: "$approvedReports" },
        score: {
          $add: [
            { $multiply: [{ $size: "$completedGoals" }, 5] },
            { $multiply: [{ $size: "$approvedReports" }, 3] },
            { $multiply: ["$streak", 2] }
          ]
        }
      }
    },
    { $sort: { score: -1, streak: -1, name: 1 } },
    {
      $project: {
        name: 1,
        email: 1,
        profileImage: 1,
        streak: 1,
        score: 1,
        completedGoalsCount: 1,
        approvedReportsCount: 1
      }
    },
    { $limit: 50 }
  ]);

  res.json(leaderboard);
});
