import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#11162b",
          950: "#090d1d",
        },
        purple: {
          50: "#f5f3ff",
          100: "#ede9fe",
          500: "#7c5ce7",
          600: "#6d4bd2",
          700: "#5c3cbd",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.03), 0 8px 24px rgba(15, 23, 42, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
