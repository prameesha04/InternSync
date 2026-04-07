import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Sidebar = ({ links }) => {
  const { user } = useAuth();
  const { theme, toggle } = useTheme();

  return (
    <aside className="glass min-h-screen w-full max-w-[240px] px-6 py-8 flex flex-col">
      <div>
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="InternSync" className="h-8 w-8" />
          <div>
            <p className="text-lg font-semibold">InternSync</p>
            <p className="text-xs text-white/60">{user?.role}</p>
          </div>
        </div>
        <nav className="mt-10 flex flex-col gap-2">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm transition ${
                  isActive ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
      <button
        onClick={toggle}
        className="mt-auto rounded-full border border-white/20 px-4 py-2 text-xs"
      >
        {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
      </button>
    </aside>
  );
};

export default Sidebar;
