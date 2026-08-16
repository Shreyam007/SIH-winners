import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        accent: "var(--color-accent)",
        background: "var(--color-background)",
        foreground: "var(--color-foreground)",
        card: "var(--color-card)",
        muted: "var(--color-muted)",
        "muted-foreground": "var(--color-muted-foreground)",
        border: "var(--color-border)",
        destructive: "var(--color-destructive)",
        status: {
          approved: {
            fg: "var(--status-approved-fg)",
            bg: "var(--status-approved-bg)",
          },
          review: {
            fg: "var(--status-review-fg)",
            bg: "var(--status-review-bg)",
          },
          submitted: {
            fg: "var(--status-submitted-fg)",
            bg: "var(--status-submitted-bg)",
          },
        },
      },
      fontFamily: {
        atkinson: ["var(--font-atkinson)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
