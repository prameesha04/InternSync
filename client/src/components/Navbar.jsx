import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const Navbar = () => {
  const { theme, toggle } = useTheme();
  return (
    <header className="flex items-center justify-between py-6">
      <Link to="/" className="flex items-center gap-3 text-xl font-semibold">
        <img src="/logo.svg" alt="InternSync" className="h-9 w-9" />
        <span>InternSync</span>
      </Link>
      <div className="flex items-center gap-4">
        <button
          onClick={toggle}
          className="rounded-full border border-white/20 px-4 py-2 text-sm"
        >
          {theme === "dark" ? "Light" : "Dark"} Mode
        </button>
        <Link
          to="/role"
          className="rounded-full bg-gradient-to-r from-neon to-ocean px-6 py-2 font-semibold"
        >
          Get Started
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
