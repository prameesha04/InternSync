import asyncHandler from "express-async-handler";
import Report from "../models/Report.js";
import User from "../models/User.js";
import Goal from "../models/Goal.js";
import { getISOWeek, previousWeek } from "../utils/week.js";
import { calculatePerformanceScore } from "../utils/score.js";

const updatePerformance = async (internId) => {
  const completedGoals = await Goal.countDocuments({ assignedTo: internId, status: "completed" });
  const approvedReports = await Report.countDocuments({ internId, status: "approved" });
  const user = await User.findById(internId);
  if (!user) return;
  user.performanceScore = calculatePerformanceScore({
    completedGoals,
    approvedReports,
    streak: user.streak
  });
  await user.save();
};

const buildReportFilter = async ({ status, search, internId, internName, startDate, endDate, reportIds }) => {
  const filter = {};
  if (status) filter.status = status;
  if (internId) filter.internId = internId;
  if (search) filter.content = { $regex: search, $options: "i" };
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) filter.createdAt.$lte = new Date(endDate);
  }
  if (Array.isArray(reportIds) && reportIds.length > 0) {
    filter._id = { $in: reportIds };
  }
  if (internName) {
    const interns = await User.find({ name: { $regex: internName, $options: "i" } }).select("_id");
    filter.internId = { $in: interns.map((intern) => intern._id) };
  }
  return filter;
};

const buildSort = ({ sortBy, sortOrder }) => {
  const sortMap = {
    date: "createdAt",
    status: "status",
    intern: "internName"
  };
  const sortField = sortMap[sortBy] || sortBy || "createdAt";
  const sortDirection = sortOrder === "asc" ? 1 : -1;
  return { sortField, sortDirection };
};

const toCsv = (rows) => {
  const escape = (value) => {
    if (value === null || value === undefined) return "";
    const str = String(value).replace(/\r?\n/g, " ").replace(/"/g, '""');
    return `"${str}"`;
  };

  const header = [
    "Intern Name",
    "Intern Email",
    "Week",
    "Status",
    "Submitted Date",
    "Feedback"
  ];

  const lines = rows.map((row) => [
    escape(row.internName),
    escape(row.internEmail),
    escape(row.week),
    escape(row.status),
    escape(row.submittedAt),
    escape(row.feedback)
  ]);

  return [header.map(escape).join(","), ...lines.map((line) => line.join(","))].join("\n");
};

export const submitReport = asyncHandler(async (req, res) => {
  const { content, week } = req.body;
  if (!content) {
    res.status(400);
    throw new Error("Content is required");
  }
  const weekValue = week || getISOWeek();
  const existing = await Report.findOne({ internId: req.user._id, week: weekValue });
  if (existing) {
    res.status(400);
    throw new Error("Report for this week already exists");
  }
  const report = await Report.create({
    internId: req.user._id,
    content,
    week: weekValue
  });

  const user = await User.findById(req.user._id);
  const expectedPrev = previousWeek(weekValue);
  if (user.lastReportWeek === expectedPrev) {
    user.streak += 1;
  } else {
    user.streak = 1;
  }
  user.lastReportWeek = weekValue;
  await user.save();

  await updatePerformance(req.user._id);

  res.status(201).json(report);
});

export const listMyReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ internId: req.user._id }).sort({ createdAt: -1 });
  res.json(reports);
});

export const listReports = asyncHandler(async (req, res) => {
  const {
    status,
    search,
    internId,
    internName,
    page = 1,
    limit = 8,
    sortBy = "date",
    sortOrder = "desc",
    startDate,
    endDate
  } = req.query;

  const filter = await buildReportFilter({ status, search, internId, internName, startDate, endDate });
  const { sortField, sortDirection } = buildSort({ sortBy, sortOrder });
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Report.countDocuments(filter);

  if (sortField === "internName") {
    const reports = await Report.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: "users",
          localField: "internId",
          foreignField: "_id",
          as: "intern"
        }
      },
      { $unwind: { path: "$intern", preserveNullAndEmptyArrays: true } },
      { $addFields: { internName: "$intern.name" } },
      { $sort: { internName: sortDirection, createdAt: -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $project: {
          content: 1,
          week: 1,
          status: 1,
          feedback: 1,
          createdAt: 1,
          internId: 1,
          intern: { _id: "$intern._id", name: "$intern.name", email: "$intern.email" }
        }
      }
    ]);

    res.json({
      data: reports.map((item) => ({
        ...item,
        internId: item.intern
      })),
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
    return;
  }

  const reports = await Report.find(filter)
    .populate("internId", "name email")
    .sort({ [sortField]: sortDirection })
    .skip(skip)
    .limit(Number(limit));

  res.json({
    data: reports,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

export const exportReportsCsv = asyncHandler(async (req, res) => {
  const {
    status,
    search,
    internId,
    internName,
    sortBy = "date",
    sortOrder = "desc",
    startDate,
    endDate,
    reportIds
  } = req.query;

  const parsedIds = reportIds ? String(reportIds).split(",").filter(Boolean) : [];

  const filter = await buildReportFilter({
    status,
    search,
    internId,
    internName,
    startDate,
    endDate,
    reportIds: parsedIds
  });
  const { sortField, sortDirection } = buildSort({ sortBy, sortOrder });

  let reports = [];
  if (sortField === "internName") {
    reports = await Report.aggregate([
      { $match: filter },
      {
        $lookup: {
          from: "users",
          localField: "internId",
          foreignField: "_id",
          as: "intern"
        }
      },
      { $unwind: { path: "$intern", preserveNullAndEmptyArrays: true } },
      { $addFields: { internName: "$intern.name", internEmail: "$intern.email" } },
      { $sort: { internName: sortDirection, createdAt: -1 } },
      {
        $project: {
          week: 1,
          status: 1,
          feedback: 1,
          createdAt: 1,
          internName: 1,
          internEmail: 1
        }
      }
    ]);
  } else {
    const docs = await Report.find(filter)
      .populate("internId", "name email")
      .sort({ [sortField]: sortDirection });
    reports = docs.map((doc) => ({
      week: doc.week,
      status: doc.status,
      feedback: doc.feedback,
      createdAt: doc.createdAt,
      internName: doc.internId?.name || "",
      internEmail: doc.internId?.email || ""
    }));
  }

  const rows = reports.map((report) => ({
    internName: report.internName || report.intern?.name || "",
    internEmail: report.internEmail || report.intern?.email || "",
    week: report.week,
    status: report.status,
    submittedAt: new Date(report.createdAt).toISOString(),
    feedback: report.feedback || ""
  }));

  const csv = toCsv(rows);
  const filename = `internsync-reports-${new Date().toISOString().slice(0, 10)}.csv`;

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename=\"${filename}\"`);
  res.status(200).send(csv);
});

export const reviewReport = asyncHandler(async (req, res) => {
  const { status, feedback } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found");
  }
  report.status = status || report.status;
  report.feedback = feedback ?? report.feedback;
  await report.save();

  await updatePerformance(report.internId);

  res.json(report);
});

export const updateReportStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found");
  }
  report.status = status || report.status;
  await report.save();

  await updatePerformance(report.internId);

  res.json(report);
});

export const addReportFeedback = asyncHandler(async (req, res) => {
  const { feedback } = req.body;
  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error("Report not found");
  }
  report.feedback = feedback ?? report.feedback;
  await report.save();
  res.json(report);
});

export const bulkUpdateReports = asyncHandler(async (req, res) => {
  const { reportIds, status } = req.body;
  if (!Array.isArray(reportIds) || reportIds.length === 0) {
    res.status(400);
    throw new Error("reportIds must be a non-empty array");
  }
  if (!status) {
    res.status(400);
    throw new Error("status is required");
  }

  await Report.updateMany({ _id: { $in: reportIds } }, { $set: { status } });

  const affected = await Report.find({ _id: { $in: reportIds } });
  const internIds = [...new Set(affected.map((report) => String(report.internId)))].map((id) => id);

  for (const id of internIds) {
    await updatePerformance(id);
  }

  res.json({ message: "Reports updated", count: reportIds.length });
});
