import { Routes, Route } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import InternHome from "./intern/InternHome";
import InternGoals from "./intern/InternGoals";
import InternReports from "./intern/InternReports";
import InternFeedback from "./intern/InternFeedback";
import InternLeaderboard from "./intern/InternLeaderboard";

const InternDashboard = () => {
  const links = [
    { to: "/intern", label: "Overview" },
    { to: "/intern/goals", label: "My Goals" },
    { to: "/intern/reports", label: "Submit Report" },
    { to: "/intern/feedback", label: "Feedback" },
    { to: "/intern/leaderboard", label: "Leaderboard" },
    { to: "/profile", label: "Profile" }
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white">
      <div className="flex">
        <Sidebar links={links} />
        <main className="flex-1 px-10 py-8">
          <Routes>
            <Route path="/" element={<InternHome />} />
            <Route path="/goals" element={<InternGoals />} />
            <Route path="/reports" element={<InternReports />} />
            <Route path="/feedback" element={<InternFeedback />} />
            <Route path="/leaderboard" element={<InternLeaderboard />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default InternDashboard;
