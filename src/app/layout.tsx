import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "키오스크 연습실 | 가게 가기 전에 미리 눌러보는 쉬운 주문 연습",
  description:
    "커피, 버거, 동네 식당 키오스크 주문을 집에서 미리 연습하는 어르신용 연습실. 큰 글씨, 음성 안내, 단계마다 힌트를 제공합니다.",
  applicationName: "키오스크 연습실",
  openGraph: {
    title: "키오스크 연습실",
    description: "가게 가기 전에 미리 눌러보는 쉬운 주문 연습",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#FBF7F0",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
