import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    internId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    week: { type: String, required: true },
    message: { type: String, required: true },
    sentAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
