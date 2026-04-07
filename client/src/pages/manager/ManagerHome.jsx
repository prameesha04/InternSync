import { useEffect, useState } from "react";
import api from "../../api/axios";
import StatCard from "../../components/StatCard";
import GlassCard from "../../components/GlassCard";

const ManagerHome = () => {
  const [analytics, setAnalytics] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [internCount, setInternCount] = useState(0);

  useEffect(() => {
    const load = async () => {
      const [{ data: analyticsData }, { data: leaderboardData }, { data: internsData }] = await Promise.all([
        api.get("/dashboard/analytics"),
        api.get("/dashboard/leaderboard"),
        api.get("/users/interns")
      ]);
      setAnalytics(analyticsData);
      setLeaderboard(leaderboardData);
      setInternCount(internsData.length);
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Manager Overview</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Completion" value={`${analytics?.completionRate ?? 0}%`} sub="Goals completed" />
        <StatCard label="Total Goals" value={analytics?.totalGoals ?? 0} sub="Across all interns" />
        <StatCard label="Interns" value={internCount} sub="Active cohort" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <h3 className="text-lg font-semibold">Top Performers</h3>
          <div className="mt-4 space-y-4">
            {leaderboard.map((intern, index) => (
              <div key={intern._id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">#{index + 1} {intern.name}</p>
                  <p className="text-xs text-white/60">Streak: {intern.streak} weeks</p>
                </div>
                <p className="text-sm text-white/70">Score: {intern.performanceScore}</p>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="text-lg font-semibold">Weekly Pulse</h3>
          <p className="mt-3 text-sm text-white/60">
            Reports collected: {analytics?.weeklyProgress?.reduce((acc, cur) => acc + cur.reports, 0) ?? 0}
          </p>
          <p className="mt-2 text-sm text-white/60">Keep engagement high with reminders.</p>
        </GlassCard>
      </div>
    </div>
  );
};

export default ManagerHome;
