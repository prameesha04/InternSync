import express from "express";
import { protect, requireRole } from "../middleware/auth.js";
import {
  submitReport,
  listMyReports,
  listReports,
  exportReportsCsv,
  reviewReport,
  updateReportStatus,
  addReportFeedback,
  bulkUpdateReports
} from "../controllers/reportController.js";

const router = express.Router();

router.post("/", protect, requireRole("intern"), submitReport);
router.get("/my", protect, requireRole("intern"), listMyReports);

router.get("/", protect, requireRole("manager"), listReports);
router.get("/export/csv", protect, requireRole("manager"), exportReportsCsv);
router.put("/:id/review", protect, requireRole("manager"), reviewReport);
router.patch("/:id/status", protect, requireRole("manager"), updateReportStatus);
router.post("/:id/feedback", protect, requireRole("manager"), addReportFeedback);
router.post("/bulk/status", protect, requireRole("manager"), bulkUpdateReports);

export default router;
