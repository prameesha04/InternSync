import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    internId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true },
    week: { type: String, required: true },
    status: { type: String, enum: ["submitted", "approved", "rejected"], default: "submitted" },
    feedback: { type: String, default: "" }
  },
  { timestamps: true }
);

reportSchema.index({ internId: 1, week: 1 }, { unique: true });

export default mongoose.model("Report", reportSchema);
