/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        quantum: {
          50:  "#f0f4ff",
          100: "#e0e8ff",
          200: "#c3d0ff",
          300: "#9db0ff",
          400: "#6d85ff",
          500: "#4a5af5",
          600: "#3640e8",
          700: "#2d33cc",
          800: "#242aa4",
          900: "#1e2282",
        },
        cyber: {
          50:  "#f0fffe",
          100: "#ccfffe",
          200: "#99fffd",
          300: "#5ffffa",
          400: "#00f5f0",
          500: "#00d4d0",
          600: "#00a9a7",
          700: "#008786",
          800: "#006b6b",
          900: "#005858",
        },
        dark: {
          900: "#070b14",
          800: "#0d1225",
          700: "#131b36",
          600: "#1a2545",
          500: "#233058",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "scan": "scan 4s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          from: { boxShadow: "0 0 10px #4a5af5, 0 0 20px #4a5af5" },
          to:   { boxShadow: "0 0 20px #00d4d0, 0 0 40px #00d4d0" },
        },
        scan: {
          "0%":   { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
      backgroundImage: {
        "grid-pattern": "linear-gradient(rgba(74,90,245,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(74,90,245,0.05) 1px, transparent 1px)",
        "quantum-gradient": "linear-gradient(135deg, #4a5af5 0%, #00d4d0 100%)",
        "dark-gradient": "linear-gradient(180deg, #070b14 0%, #0d1225 100%)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
    },
  },
  plugins: [],
};