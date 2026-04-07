import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";

const InternGoals = () => {
  const [goals, setGoals] = useState([]);
  const [filters, setFilters] = useState({ status: "", search: "" });

  const loadGoals = async () => {
    const { data } = await api.get("/goals/my", { params: filters });
    setGoals(data);
  };

  useEffect(() => {
    loadGoals();
  }, [filters]);

  const updateStatus = async (goalId, status) => {
    await api.patch(`/goals/${goalId}/status`, { status });
    loadGoals();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">My Goals</h1>
      <GlassCard className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            placeholder="Search goals"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All status</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div className="mt-6 space-y-4">
          {goals.map((goal) => (
            <div key={goal._id} className="glass rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{goal.title}</p>
                  <p className="text-sm text-white/60">{goal.description}</p>
                </div>
                <select
                  className="rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs"
                  value={goal.status}
                  onChange={(e) => updateStatus(goal._id, e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="mt-2 text-xs text-white/50">
                Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString() : "-"}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default InternGoals;
