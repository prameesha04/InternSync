import { Routes, Route } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import ManagerHome from "./manager/ManagerHome";
import ManagerGoals from "./manager/ManagerGoals";
import ManagerReports from "./manager/ManagerReports";
import ManagerInterns from "./manager/ManagerInterns";
import ManagerAnalytics from "./manager/ManagerAnalytics";
import ManagerLeaderboard from "./manager/ManagerLeaderboard";

const ManagerDashboard = () => {
  const links = [
    { to: "/manager", label: "Overview" },
    { to: "/manager/goals", label: "Goals" },
    { to: "/manager/reports", label: "Reports" },
    { to: "/manager/leaderboard", label: "Leaderboard" },
    { to: "/manager/interns", label: "Interns" },
    { to: "/manager/analytics", label: "Analytics" },
    { to: "/profile", label: "Profile" }
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white">
      <div className="flex">
        <Sidebar links={links} />
        <main className="flex-1 px-10 py-8">
          <Routes>
            <Route path="/" element={<ManagerHome />} />
            <Route path="/goals" element={<ManagerGoals />} />
            <Route path="/reports" element={<ManagerReports />} />
            <Route path="/leaderboard" element={<ManagerLeaderboard />} />
            <Route path="/interns" element={<ManagerInterns />} />
            <Route path="/analytics" element={<ManagerAnalytics />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default ManagerDashboard;
