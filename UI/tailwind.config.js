import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    screens: {
      sm: "480px",
      md: "768px",
      lg: "976px",
      xl: "1440px",
    },
    colors: {
      blue: "#1fb6ff",
      pink: "#ff49db",
      orange: "#ff7849",
      green: "#13ce66",
      "gray-dark": "#273444",
      gray: "#8492a6",
      "gray-light": "#d3dce6",
    },
    fontFamily: {
      sans: ["Graphik", "sans-serif"],
      serif: ["Merriweather", "serif"],
    },
    extend: {
      spacing: {
        128: "32rem",
        144: "36rem",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  // Admin only: no global reset, no .container (the public Teacher page has its own), utilities apply inside .admin-root only.
  corePlugins: { preflight: false, container: false },
  important: ".admin-root",
  darkMode: "class",
  plugins: [daisyui],
  // Prefix DaisyUI components (d-btn, d-card) so they cannot clash with the public CSS.
  // Light theme only. The admin background is white, so the OS dark mode must not switch DaisyUI to dark.
  daisyui: { prefix: "d-", themes: ["light"], darkTheme: "light" },
};
