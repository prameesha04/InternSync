import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";

const ManagerGoals = () => {
  const [goals, setGoals] = useState([]);
  const [interns, setInterns] = useState([]);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    deadline: "",
    priority: "medium"
  });

  const loadGoals = async () => {
    const { data } = await api.get("/goals", { params: filters });
    setGoals(data);
  };

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/users/interns");
      setInterns(data);
      await loadGoals();
    };
    load();
  }, []);

  useEffect(() => {
    loadGoals();
  }, [filters]);

  const handleCreate = async (event) => {
    event.preventDefault();
    await api.post("/goals", form);
    setForm({ title: "", description: "", assignedTo: "", deadline: "", priority: "medium" });
    loadGoals();
  };

  const handleDelete = async (id) => {
    await api.delete(`/goals/${id}`);
    loadGoals();
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Goals</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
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
            <select
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">All priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="mt-6 space-y-4">
            {goals.map((goal) => (
              <div key={goal._id} className="glass rounded-xl p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{goal.title}</p>
                    <p className="text-sm text-white/60">{goal.description}</p>
                    <p className="mt-2 text-xs text-white/50">
                      Assigned to: {goal.assignedTo?.name || "Unassigned"}
                    </p>
                  </div>
                  <button className="text-xs text-red-300" onClick={() => handleDelete(goal._id)}>
                    Delete
                  </button>
                </div>
                <div className="mt-2 flex gap-4 text-xs text-white/50">
                  <span>Status: {goal.status}</span>
                  <span>Priority: {goal.priority}</span>
                  <span>Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString() : "-"}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="text-lg font-semibold">Create Goal</h3>
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            <input
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <textarea
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              placeholder="Description"
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              value={form.assignedTo}
              onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
            >
              <option value="">Assign to intern</option>
              {interns.map((intern) => (
                <option key={intern._id} value={intern._id}>
                  {intern.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
            <select
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button className="w-full rounded-full bg-gradient-to-r from-neon to-ocean px-4 py-2 text-sm font-semibold">
              Create Goal
            </button>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};

export default ManagerGoals;
