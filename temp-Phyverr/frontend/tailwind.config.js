/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#242720",
        muted: "#777a70",
        paper: "#f8f7f3",
        gold: "#c99a45",
        olive: "#68745a",
        line: "#e9e7df",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(36, 39, 32, 0.07)",
      },
    },
  },
  plugins: [],
};