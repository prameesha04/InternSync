import express from "express";
import { protect, requireRole } from "../middleware/auth.js";
import { getProfile, updateProfile, listInterns } from "../controllers/userController.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/me", protect, getProfile);
router.put("/me", protect, upload.single("profileImage"), updateProfile);
router.get("/interns", protect, requireRole("manager"), listInterns);

export default router;
