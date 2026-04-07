import { motion } from "framer-motion";
import Navbar from "../components/Navbar";

const features = [
  {
    title: "Goal Intelligence",
    description: "Assign, prioritize, and track internship goals with live visibility."
  },
  {
    title: "Weekly Insight Reports",
    description: "Collect rich weekly updates with feedback loops and approvals."
  },
  {
    title: "Performance Analytics",
    description: "Monitor completion rates, streaks, and leaderboard momentum."
  }
];

const steps = [
  "Create your program and invite interns",
  "Assign goals and milestones with deadlines",
  "Review weekly reports and provide feedback",
  "Celebrate progress with streaks and leaderboard"
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white">
      <div className="mx-auto max-w-6xl px-6">
        <Navbar />
        <section className="grid gap-12 py-16 lg:grid-cols-2 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-sm uppercase tracking-[0.3em] text-white/60">Internship Progress Tracker</p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight md:text-5xl">
              <span className="text-gradient">InternSync</span> keeps internships aligned, motivated, and measurable.
            </h1>
            <p className="mt-6 text-lg text-white/70">
              A premium workspace for managers and interns to track goals, report progress, and build winning streaks.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/role"
                className="rounded-full bg-gradient-to-r from-neon to-ocean px-8 py-3 text-sm font-semibold"
              >
                Get Started
              </a>
              <button className="rounded-full border border-white/20 px-8 py-3 text-sm">Watch Demo</button>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass rounded-3xl bg-hero p-8 shadow-glass"
          >
            <div className="space-y-6">
              <div className="glass rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Weekly Streak</p>
                <p className="mt-3 text-3xl font-semibold">7 Weeks</p>
                <p className="mt-2 text-white/60">Interns stay consistent with automatic reminders.</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-white/50">Completion Rate</p>
                <p className="mt-3 text-3xl font-semibold">92%</p>
                <p className="mt-2 text-white/60">Goals stay on track across every team.</p>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="py-16">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-3xl font-semibold">Premium Features</h2>
            <p className="text-sm text-white/60">Built for scale, powered by insights.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6"
              >
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm text-white/60">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="py-16">
          <h2 className="text-3xl font-semibold">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {steps.map((step, index) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-6"
              >
                <p className="text-sm uppercase tracking-[0.2em] text-white/50">Step {index + 1}</p>
                <p className="mt-3 text-lg">{step}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="py-16">
          <div className="glass flex flex-col items-start justify-between gap-6 rounded-3xl p-10 md:flex-row md:items-center">
            <div>
              <h3 className="text-2xl font-semibold">Ready to orchestrate internship success?</h3>
              <p className="mt-3 text-white/60">Launch InternSync in minutes and keep every report on track.</p>
            </div>
            <a
              href="/role"
              className="rounded-full bg-gradient-to-r from-neon to-ocean px-8 py-3 text-sm font-semibold"
            >
              Start Tracking
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Landing;
