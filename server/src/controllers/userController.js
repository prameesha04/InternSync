import asyncHandler from "express-async-handler";
import User from "../models/User.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  const { name, email } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;
  if (req.file) {
    user.profileImage = `/uploads/${req.file.filename}`;
  }
  await user.save();
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    streak: user.streak,
    performanceScore: user.performanceScore
  });
});

export const listInterns = asyncHandler(async (req, res) => {
  const interns = await User.find({ role: "intern" }).select("-password");
  res.json(interns);
});
