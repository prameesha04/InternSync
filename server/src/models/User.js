import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["manager", "intern"], required: true },
    profileImage: { type: String, default: "" },
    streak: { type: Number, default: 0 },
    lastReportWeek: { type: String, default: "" },
    performanceScore: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
