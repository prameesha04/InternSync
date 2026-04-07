import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";

const badgeFor = (rank, streak) => {
  if (rank === 1) return "Top Performer";
  if (streak >= 6) return "Consistent";
  return "Rising";
};

const Leaderboard = () => {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/leaderboard");
      setRows(data);
    };
    load();
  }, []);

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Leaderboard</h1>
          <p className="text-sm text-white/60">Ranked by goals completed, approved reports, and streaks.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-4">
        {rows.map((intern, index) => (
          <motion.div
            key={intern._id || intern.name}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <GlassCard className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
                  {index + 1}
                </div>
                <div>
                  <p className="text-lg font-semibold">{intern.name}</p>
                  <p className="text-xs text-white/60">{intern.email}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <p className="text-xs text-white/50">Score</p>
                  <p className="font-semibold">{intern.score}</p>
                </div>
                <div>
                  <p className="text-xs text-white/50">Streak</p>
                  <p className="font-semibold">{intern.streak} weeks</p>
                </div>
                <div>
                  <p className="text-xs text-white/50">Goals</p>
                  <p className="font-semibold">{intern.completedGoalsCount}</p>
                </div>
                <div>
                  <p className="text-xs text-white/50">Approved</p>
                  <p className="font-semibold">{intern.approvedReportsCount}</p>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white/70">
                  {badgeFor(index + 1, intern.streak)}
                </span>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
