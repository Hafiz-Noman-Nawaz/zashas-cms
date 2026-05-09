/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}", "./src/app/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#f9f6f1",
          100: "#f2ede6",
          200: "#e6ded3",
          300: "#d6c8b8",
          400: "#c3ad97",
          500: "#b69a7e",
          600: "#9e7f63",
          700: "#7b5c43",
          800: "#5a3f2e",
          900: "#2d2018"
        },
        ember: {
          500: "#c26a3d",
          600: "#a0552e"
        },
        jade: {
          500: "#2b7a6d",
          600: "#23655a"
        },
        ink: {
          900: "#1b1410"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "serif"]
      },
      boxShadow: {
        soft: "0 10px 35px rgba(27, 20, 16, 0.08)",
        card: "0 20px 60px rgba(27, 20, 16, 0.12)"
      }
    }
  },
  plugins: []
};
