import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#111C33",
          2: "#33415C",
          muted: "#5A6880",
          faint: "#8C97AA",
        },
        paper: "#FBF7F0",
        card: "#FFFFFF",
        brand: {
          DEFAULT: "#1B4CE0",
          700: "#143AB0",
          100: "#E3E9FF",
          50: "#EFF3FF",
        },
        warm: {
          DEFAULT: "#E4570E",
          100: "#FFEBDD",
        },
        good: "#127A45",
        hint: "#FFC400",
        line: "#D8DEE9",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Apple SD Gothic Neo",
          "Pretendard",
          "Pretendard Variable",
          "Noto Sans KR",
          "Malgun Gothic",
          "맑은 고딕",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 2px 4px rgba(17,28,51,.06), 0 10px 28px -16px rgba(17,28,51,.35)",
        sheet: "0 -12px 32px -18px rgba(17,28,51,.45)",
      },
      keyframes: {
        hintPulse: {
          "0%, 100%": {
            boxShadow: "0 0 0 0 rgba(255,196,0,.0)",
            borderColor: "#FFC400",
          },
          "50%": {
            boxShadow: "0 0 0 8px rgba(255,196,0,.45)",
            borderColor: "#E0A800",
          },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          from: { opacity: "0", transform: "scale(.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        hintPulse: "hintPulse 1.1s ease-in-out infinite",
        rise: "rise .22s ease",
        pop: "pop .2s ease",
      },
    },
  },
  plugins: [],
};

export default config;
