import cron from "node-cron";
import User from "../models/User.js";
import Report from "../models/Report.js";
import Notification from "../models/Notification.js";
import { getISOWeek } from "./week.js";

const sendWeeklyReminders = async () => {
  const week = getISOWeek();
  const interns = await User.find({ role: "intern" });
  for (const intern of interns) {
    const existing = await Report.findOne({ internId: intern._id, week });
    if (!existing) {
      await Notification.create({
        internId: intern._id,
        week,
        message: "Reminder: Please submit your weekly progress report."
      });
    }
  }
  console.log(`Reminder job ran for ${week}`);
};

export const startCronJobs = () => {
  cron.schedule("0 9 * * 1", () => {
    sendWeeklyReminders().catch((error) => console.error("Reminder job error", error));
  });
};
