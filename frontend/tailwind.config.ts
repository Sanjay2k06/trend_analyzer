import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        panel: "var(--color-panel)",
        card: "var(--color-card)",
        accent: "var(--color-accent)",
        accent2: "var(--color-accent-2)",
        text: "var(--color-text)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(200,169,126,0.2), 0 20px 50px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
