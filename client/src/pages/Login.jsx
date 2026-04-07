import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await login(form);
      const user = JSON.parse(localStorage.getItem("internsync_user"));
      navigate(user.role === "manager" ? "/manager" : "/intern");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white flex items-center justify-center px-6">
      <div className="glass w-full max-w-md rounded-2xl p-8">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-sm text-white/60">Sign in to your InternSync workspace.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
          {error && <p className="text-sm text-red-400">{error}</p>}
          <button className="w-full rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-3 text-sm font-semibold">
            Sign In
          </button>
        </form>
        <p className="mt-6 text-sm text-white/60">
          New here? <Link to="/role" className="text-white underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
