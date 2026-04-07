/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        night: "#0B0F1C",
        ink: "#10162A",
        neon: "#7C5CFF",
        ocean: "#2D8CFF",
        glow: "#9B87FF"
      },
      boxShadow: {
        glass: "0 8px 30px rgba(0,0,0,0.35)",
        glow: "0 0 40px rgba(124,92,255,0.35)"
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top left, rgba(124,92,255,0.25), transparent 45%), radial-gradient(circle at bottom right, rgba(45,140,255,0.25), transparent 40%)",
        glass: "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))"
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "sans-serif"]
      }
    }
  },
  plugins: [require("@tailwindcss/forms")]
};
