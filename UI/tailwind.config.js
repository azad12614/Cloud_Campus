import daisyui from "daisyui";

// Brand colors and fonts come from the public site (see :root in src/index.css).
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
    fontFamily: {
      sans: ["Inter", "sans-serif"],
      serif: ["Jost", "sans-serif"],
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: "#02a9f7",
          dark: "#02577a",
          navy: "#01303f",
          ink: "#0f172a",
          accent: "#00f7ff",
          paper: "#f9fcfe",
        },
      },
    },
  },
  // Admin only: no global reset, no .container (the public Teacher page has its own), utilities apply inside .admin-root only.
  corePlugins: { preflight: false, container: false },
  important: ".admin-root",
  darkMode: "class",
  plugins: [daisyui],
  daisyui: {
    // Prefix DaisyUI components (d-btn, d-card) so they cannot clash with the public CSS.
    prefix: "d-",
    // One light theme in the site colors. The OS dark mode must not switch DaisyUI to another theme.
    themes: [
      {
        campus: {
          "color-scheme": "light",
          primary: "#02a9f7",
          "primary-content": "#0b1c24",
          secondary: "#01303f",
          "secondary-content": "#f0f4f8",
          accent: "#0891b2",
          "accent-content": "#ffffff",
          neutral: "#0f172a",
          "neutral-content": "#f0f4f8",
          "base-100": "#ffffff",
          "base-200": "#f1f5f9",
          "base-300": "#e2e8f0",
          "base-content": "#0f172a",
          info: "#02a9f7",
          success: "#22c55e",
          warning: "#facc15",
          error: "#ca191c",
          "--rounded-box": "0.5rem",
          "--rounded-btn": "0.375rem",
        },
      },
    ],
    darkTheme: "campus",
  },
};
