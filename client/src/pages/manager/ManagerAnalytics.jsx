import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";
import CompletionChart from "../../components/charts/CompletionChart";
import WeeklyProgressChart from "../../components/charts/WeeklyProgressChart";

const ManagerAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/dashboard/analytics");
      setAnalytics(data);
    };
    load();
  }, []);

  if (!analytics) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">Analytics</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <h3 className="text-lg font-semibold">Completion Rate</h3>
          <div className="mt-6 h-64">
            <CompletionChart completed={analytics.completedGoals} total={analytics.totalGoals} />
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="text-lg font-semibold">Weekly Progress</h3>
          <div className="mt-6 h-64">
            <WeeklyProgressChart dataPoints={analytics.weeklyProgress} />
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default ManagerAnalytics;
