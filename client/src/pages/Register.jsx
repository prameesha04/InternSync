import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [search] = useSearchParams();
  const presetRole = search.get("role") || "intern";
  const [form, setForm] = useState({ name: "", email: "", password: "", role: presetRole });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await register(form);
      const user = JSON.parse(localStorage.getItem("internsync_user"));
      navigate(user.role === "manager" ? "/manager" : "/intern");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white flex items-center justify-center px-6">
      <div className="glass w-full max-w-md rounded-2xl p-8">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-white/60">Choose a role and start tracking progress.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Password"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <select
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="manager">Manager</option>
            <option value="intern">Intern</option>
          </select>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button className="w-full rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-3 text-sm font-semibold">
            Create Account
          </button>
        </form>
        <p className="mt-6 text-sm text-white/60">
          Already have an account? <Link to="/login" className="text-white underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
