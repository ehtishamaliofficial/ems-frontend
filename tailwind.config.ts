import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "slide-down": "slideDown 0.3s ease-out forwards",
        "blob-float": "blob-float 18s infinite alternate ease-in-out",
        "float-shapes": "float-shapes 12s infinite alternate ease-in-out",
        "rotate-shape": "rotate-shape 20s linear infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "blob-float": {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -50px) scale(1.08)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.96)" },
          "100%": { transform: "translate(0px, 0px) scale(1)" },
        },
        "float-shapes": {
          "0%": { transform: "translateY(0px) scale(1)" },
          "100%": { transform: "translateY(-30px) scale(1.05)" },
        },
        "rotate-shape": {
          "0%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-20px) rotate(180deg)" },
          "100%": { transform: "translateY(0) rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
