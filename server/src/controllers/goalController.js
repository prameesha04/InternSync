import asyncHandler from "express-async-handler";
import Goal from "../models/Goal.js";

export const createGoal = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, deadline, status, priority } = req.body;
  const goal = await Goal.create({
    title,
    description,
    assignedTo,
    deadline,
    status,
    priority,
    createdBy: req.user._id
  });
  res.status(201).json(goal);
});

export const updateGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findById(req.params.id);
  if (!goal) {
    res.status(404);
    throw new Error("Goal not found");
  }
  if (String(goal.createdBy) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not allowed");
  }
  const { title, description, assignedTo, deadline, status, priority } = req.body;
  if (title !== undefined) goal.title = title;
  if (description !== undefined) goal.description = description;
  if (assignedTo !== undefined) goal.assignedTo = assignedTo;
  if (deadline !== undefined) goal.deadline = deadline;
  if (status !== undefined) goal.status = status;
  if (priority !== undefined) goal.priority = priority;

  const updated = await goal.save();
  res.json(updated);
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findById(req.params.id);
  if (!goal) {
    res.status(404);
    throw new Error("Goal not found");
  }
  if (String(goal.createdBy) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not allowed");
  }
  await goal.deleteOne();
  res.json({ message: "Goal deleted" });
});

export const listGoals = asyncHandler(async (req, res) => {
  const { status, priority, assignedTo, search } = req.query;
  const filter = { createdBy: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignedTo) filter.assignedTo = assignedTo;
  if (search) filter.title = { $regex: search, $options: "i" };

  const goals = await Goal.find(filter).populate("assignedTo", "name email");
  res.json(goals);
});

export const listMyGoals = asyncHandler(async (req, res) => {
  const { status, priority, search } = req.query;
  const filter = { assignedTo: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.title = { $regex: search, $options: "i" };
  const goals = await Goal.find(filter).sort({ deadline: 1 });
  res.json(goals);
});

export const updateGoalStatus = asyncHandler(async (req, res) => {
  const goal = await Goal.findById(req.params.id);
  if (!goal) {
    res.status(404);
    throw new Error("Goal not found");
  }
  if (String(goal.assignedTo) !== String(req.user._id)) {
    res.status(403);
    throw new Error("Not allowed");
  }
  const { status } = req.body;
  goal.status = status || goal.status;
  const updated = await goal.save();
  res.json(updated);
});
