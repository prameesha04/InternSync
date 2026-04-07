import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";

const InternHome = () => {
  const { user, setUser } = useAuth();
  const [goals, setGoals] = useState([]);
  const [reports, setReports] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const load = async () => {
      const [goalsRes, reportsRes, leaderboardRes, notificationsRes, meRes] = await Promise.all([
        api.get("/goals/my"),
        api.get("/reports/my"),
        api.get("/dashboard/leaderboard"),
        api.get("/dashboard/notifications"),
        api.get("/users/me")
      ]);
      setGoals(goalsRes.data);
      setReports(reportsRes.data);
      setLeaderboard(leaderboardRes.data);
      setNotifications(notificationsRes.data);
      const updatedUser = { ...user, ...meRes.data };
      localStorage.setItem("internsync_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    };
    load();
  }, []);

  const completed = goals.filter((goal) => goal.status === "completed").length;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Welcome back, {user?.name}</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Streak" value={`${user?.streak || 0} weeks`} sub="Weekly submissions" />
        <StatCard label="Goals" value={`${completed}/${goals.length}`} sub="Completed" />
        <StatCard label="Reports" value={reports.length} sub="Total submitted" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <h3 className="text-lg font-semibold">Leaderboard</h3>
          <div className="mt-4 space-y-4">
            {leaderboard.map((intern, index) => (
              <div key={intern._id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">#{index + 1} {intern.name}</p>
                  <p className="text-xs text-white/60">Streak: {intern.streak}</p>
                </div>
                <p className="text-sm text-white/70">Score: {intern.performanceScore}</p>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="text-lg font-semibold">Reminders</h3>
          <div className="mt-4 space-y-3 text-sm text-white/70">
            {notifications.map((note) => (
              <p key={note._id}>{note.message}</p>
            ))}
            {notifications.length === 0 && <p className="text-white/60">No reminders yet.</p>}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default InternHome;
