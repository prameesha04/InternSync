import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import api from "../../api/axios";
import GlassCard from "../../components/GlassCard";
import { useAuth } from "../../context/AuthContext";

const badgeFor = (rank, streak) => {
  if (rank === 1) return "Top Performer";
  if (streak >= 6) return "Consistent";
  return "Rising";
};

const StatChip = ({ label, value, highlight }) => (
  <div
    className={`rounded-xl px-4 py-3 ${
      highlight ? "bg-neon/20 text-white" : "bg-white/5 text-white/70"
    }`}
  >
    <p className="text-xs uppercase tracking-[0.2em] text-white/50">{label}</p>
    <p className="mt-2 text-lg font-semibold">{value}</p>
  </div>
);

const InternLeaderboard = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/leaderboard");
      setRows(data);
    };
    load();
  }, []);

  const myIndex = useMemo(
    () => rows.findIndex((row) => String(row._id) === String(user?._id)),
    [rows, user]
  );

  const topThree = rows.slice(0, 3);
  const me = myIndex >= 0 ? rows[myIndex] : null;

  const bestScore = Math.max(...topThree.map((row) => row.score || 0), me?.score || 0);
  const bestStreak = Math.max(...topThree.map((row) => row.streak || 0), me?.streak || 0);

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Leaderboard</h1>
          <p className="text-sm text-white/60">Track your progress against peers.</p>
        </div>
        {myIndex >= 0 && (
          <div className="rounded-full bg-white/10 px-4 py-2 text-xs text-white/70">
            Your rank: #{myIndex + 1}
          </div>
        )}
      </div>

      {me && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-6"
        >
          <GlassCard className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-neon/10 via-transparent to-ocean/10" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-white/50">You vs Top 3</p>
                <h2 className="mt-3 text-xl font-semibold">Performance Snapshot</h2>
                <p className="mt-2 text-sm text-white/60">See how you stack up against the top interns.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatChip
                  label="Rank"
                  value={`#${myIndex + 1}`}
                  highlight={myIndex === 0}
                />
                <StatChip
                  label="Score"
                  value={me.score}
                  highlight={me.score === bestScore}
                />
                <StatChip
                  label="Streak"
                  value={`${me.streak} weeks`}
                  highlight={me.streak === bestStreak}
                />
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      <div className="mt-6 grid gap-4">
        {rows.map((intern, index) => {
          const isMe = String(intern._id) === String(user?._id);
          return (
            <motion.div
              key={intern._id || intern.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <GlassCard
                className={`flex flex-wrap items-center justify-between gap-4 transition ${
                  isMe ? "glow-border" : ""
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-lg font-semibold">
                      {intern.name} {isMe && <span className="text-xs text-neon">(You)</span>}
                    </p>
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
          );
        })}
      </div>
    </div>
  );
};

export default InternLeaderboard;
