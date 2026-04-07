import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const RoleSelect = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white">
      <div className="mx-auto max-w-4xl px-6 py-20">
        <h1 className="text-3xl font-semibold">Choose your role</h1>
        <p className="mt-2 text-white/60">We'll tailor your workspace experience.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            {
              title: "Manager",
              description: "Assign goals, review reports, and measure outcomes.",
              to: "/register?role=manager"
            },
            {
              title: "Intern",
              description: "Track your progress, submit weekly updates, and grow.",
              to: "/register?role=intern"
            }
          ].map((role, index) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="glass rounded-2xl p-8"
            >
              <h3 className="text-xl font-semibold">{role.title}</h3>
              <p className="mt-3 text-sm text-white/60">{role.description}</p>
              <Link
                to={role.to}
                className="mt-6 inline-flex rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-2 text-sm font-semibold"
              >
                Continue
              </Link>
            </motion.div>
          ))}
        </div>
        <p className="mt-8 text-sm text-white/60">
          Already have an account? <Link className="text-white underline" to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RoleSelect;
