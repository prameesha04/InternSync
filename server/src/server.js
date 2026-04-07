import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startCronJobs } from "./utils/cron.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, () => {
  console.log(`InternSync API running on port ${PORT}`);
});

startCronJobs();
