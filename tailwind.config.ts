import type { Config } from "tailwindcss";

/**
 * Design tokens for the deposit portal.
 * Neutrals (slate) dominate; a single refined indigo carries brand + primary actions.
 * Radii, shadows, type and motion are all systematized here — no magic values in components.
 */
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Refined indigo — used sparingly for primary actions, focus and the brand mark.
        brand: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          DEFAULT: "#4f46e5",
          dark: "#4338ca",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        // Tighter, more intentional display sizes with built-in leading + tracking.
        "display-sm": ["1.5rem", { lineHeight: "1.2", letterSpacing: "-0.02em" }],
        display: ["2rem", { lineHeight: "1.15", letterSpacing: "-0.025em" }],
        "display-lg": ["2.75rem", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
      },
      borderRadius: {
        lg: "0.625rem", // controls (inputs, buttons)
        xl: "0.875rem", // cards
        "2xl": "1.25rem", // hero surfaces
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(16 24 40 / 0.04)",
        card: "0 1px 2px 0 rgb(16 24 40 / 0.04), 0 1px 3px 0 rgb(16 24 40 / 0.06)",
        "card-lg": "0 4px 12px -2px rgb(16 24 40 / 0.08), 0 2px 6px -2px rgb(16 24 40 / 0.05)",
        pop: "0 12px 32px -8px rgb(16 24 40 / 0.16), 0 4px 12px -4px rgb(16 24 40 / 0.08)",
        "btn-primary": "0 1px 2px 0 rgb(49 46 129 / 0.3), inset 0 1px 0 0 rgb(255 255 255 / 0.12)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pop-check": {
          "0%": { transform: "scale(0.5)", opacity: "0" },
          "60%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease both",
        "fade-up": "fade-up 0.5s cubic-bezier(0.21, 1.02, 0.73, 1) both",
        "scale-in": "scale-in 0.25s cubic-bezier(0.21, 1.02, 0.73, 1) both",
        shimmer: "shimmer 1.6s infinite",
        "pop-check": "pop-check 0.4s cubic-bezier(0.21, 1.02, 0.73, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
