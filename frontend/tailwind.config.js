/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#4361ee",
        "primary-light": "#eef2ff",
      },
      keyframes: {
        marquee: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%":      { backgroundPosition: "100% 50%" },
        },
        "badge-glow": {
          "0%, 100%": { boxShadow: "0 0 4px rgba(34,197,94,0.5)" },
          "50%":      { boxShadow: "0 0 14px rgba(34,197,94,0.9), 0 0 24px rgba(67,97,238,0.3)" },
        },
        "logo-glow": {
          "0%, 100%": { boxShadow: "0 0 6px rgba(67,97,238,0.5)" },
          "50%":      { boxShadow: "0 0 18px rgba(123,47,247,0.8), 0 0 32px rgba(67,97,238,0.4)" },
        },
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%":      { opacity: "0.6", transform: "scale(1.2)" },
        },
        "shimmer": {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "slide-in-right": {
          "0%":   { transform: "translateX(110%)", opacity: "0" },
          "100%": { transform: "translateX(0)",    opacity: "1" },
        },
        "fade-out": {
          "0%":   { opacity: "1" },
          "100%": { opacity: "0" },
        },
      },
      animation: {
        marquee:       "marquee 18s linear infinite",
        "gradient-x":  "gradient-x 5s ease infinite",
        "badge-glow":  "badge-glow 2.5s ease-in-out infinite",
        "logo-glow":   "logo-glow 2.5s ease-in-out infinite",
        "pulse-dot":   "pulse-dot 2s ease-in-out infinite",
        "shimmer":          "shimmer 3s linear infinite",
        "slide-in-right":   "slide-in-right 0.3s ease-out forwards",
        "fade-out":         "fade-out 0.3s ease-in forwards",
      },
    },
  },
  plugins: [],
};
