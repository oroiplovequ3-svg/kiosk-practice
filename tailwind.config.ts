import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#241E19",
          2: "#4A4038",
          muted: "#6A5A47",
          faint: "#9C8B74",
        },
        paper: "#F3EDE3",
        card: "#FFFFFF",
        brand: {
          DEFAULT: "#B4401C",
          700: "#8A2F13",
          100: "#F3D9CF",
          50: "#FBEDE7",
        },
        warm: {
          DEFAULT: "#E4570E",
          100: "#FFEBDD",
        },
        good: "#127A45",
        hint: "#FFC400",
        line: "#DCCDBA",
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
        card: "0 2px 4px rgba(36,30,25,.06), 0 10px 28px -16px rgba(36,30,25,.35)",
        sheet: "0 -12px 32px -18px rgba(36,30,25,.45)",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          from: { opacity: "0", transform: "scale(.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        sheet: {
          from: { opacity: "0", transform: "translateY(100%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise .22s ease",
        pop: "pop .2s ease",
        sheet: "sheet .26s cubic-bezier(.22,.8,.3,1)",
      },
    },
  },
  plugins: [],
};

export default config;
