import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { user, setUser, logout } = useAuth();
  const [form, setForm] = useState({ name: "", email: "" });
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get("/users/me");
      setForm({ name: data.name, email: data.email });
    };
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("");
    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("email", form.email);
    if (file) payload.append("profileImage", file);
    const { data } = await api.put("/users/me", payload, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    const updatedUser = { ...user, ...data };
    localStorage.setItem("internsync_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setStatus("Profile updated");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-night dark:text-white px-6 py-12">
      <div className="mx-auto max-w-3xl glass rounded-2xl p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Profile</h1>
          <button onClick={logout} className="text-sm text-white/60 underline">
            Logout
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3"
            placeholder="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            type="file"
            className="w-full text-sm text-white/60"
            onChange={(e) => setFile(e.target.files[0])}
          />
          {status && <p className="text-sm text-emerald-300">{status}</p>}
          <button className="rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-3 text-sm font-semibold">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
