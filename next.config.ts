import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 로컬 검증 전용: 빌드 산출물 위치를 잠시 바꿀 때만 사용한다 (배포는 기본 .next)
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
