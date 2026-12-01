import type { Kiosk, MenuItem, ReceiptLine } from "./kiosk-data";

export type { ReceiptLine };

export type Mode = "mission" | "free";

export type Badge = {
  tier: "gold" | "silver" | "bronze";
  emoji: string;
  label: string;
  detail: string;
};

export function formatSeconds(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  if (s < 60) return `${s}초`;
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return rest === 0 ? `${m}분` : `${m}분 ${rest}초`;
}

export function badgeFor(hintsUsed: number, wrongTaps: number): Badge {
  if (hintsUsed === 0 && wrongTaps === 0) {
    return {
      tier: "gold",
      emoji: "🥇",
      label: "혼자서 척척!",
      detail: "힌트도 없이 한 번에 다 맞혔어요.",
    };
  }
  if (hintsUsed + wrongTaps <= 2) {
    return {
      tier: "silver",
      emoji: "🥈",
      label: "거의 다 혼자서!",
      detail: "조금만 더 연습하면 혼자서도 문제없어요.",
    };
  }
  return {
    tier: "bronze",
    emoji: "🥉",
    label: "끝까지 해냈어요!",
    detail: "한 번 더 연습하면 훨씬 쉬워져요.",
  };
}

/** 미션 단계 중 도움 없이 지나온 비율(%) */
export function independentRatio(steps: number, hintsUsed: number, wrongTaps: number): number {
  if (steps <= 0) return 100;
  const helped = Math.min(steps, hintsUsed + wrongTaps);
  return Math.max(0, Math.round(((steps - helped) / steps) * 100));
}

export function badgeTone(tier: Badge["tier"]): string {
  if (tier === "gold") return "가장 좋은 배지예요";
  if (tier === "silver") return "아주 잘했어요";
  return "끝까지 해낸 것도 대단해요";
}

export function linesTotal(lines: ReceiptLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
}

export function cartLines(cart: Record<string, number>, items: MenuItem[]): ReceiptLine[] {
  return Object.entries(cart)
    .map(([id, qty]) => {
      const item = items.find((i) => i.id === id);
      return item ? { name: item.name, qty, price: item.price } : null;
    })
    .filter((line): line is ReceiptLine => line !== null && line.qty > 0);
}

/** 장바구니에 담긴 총 개수 */
export function cartCount(cart: Record<string, number>): number {
  return Object.values(cart).reduce((sum, qty) => sum + Math.max(0, qty), 0);
}

export function requirementMet(cart: Record<string, number>, requireQty?: Record<string, number>): boolean {
  if (!requireQty) return Object.values(cart).some((qty) => qty > 0);
  return Object.entries(requireQty).every(([id, qty]) => (cart[id] ?? 0) >= qty);
}

export function missingItems(cart: Record<string, number>, requireQty: Record<string, number>): string[] {
  return Object.entries(requireQty)
    .filter(([id, qty]) => (cart[id] ?? 0) < qty)
    .map(([id]) => id);
}

/** 아직 담지 않은 메뉴를 사람 말로 알려 준다: "김치찌개 1개, 공기밥 1개가 더 필요해요." */
export function missingMessage(
  cart: Record<string, number>,
  requireQty: Record<string, number>,
  items: MenuItem[],
): string {
  const parts = Object.entries(requireQty)
    .map(([id, qty]) => {
      const need = qty - (cart[id] ?? 0);
      if (need <= 0) return null;
      const item = items.find((i) => i.id === id);
      return `${item ? item.name : id} ${need}개`;
    })
    .filter((part): part is string => part !== null);
  if (parts.length === 0) return "";
  return `${parts.join(", ")}가 더 필요해요. 메뉴를 눌러 담아 주세요.`;
}

export function buildShareText(input: {
  mode: Mode;
  kiosk: Pick<Kiosk, "name" | "mission">;
  seconds: number;
  hintsUsed: number;
  wrongTaps: number;
  steps: number;
  url?: string;
}): string {
  const time = formatSeconds(input.seconds);
  const url = input.url || "https://kiosk-practice-nu.vercel.app";
  if (input.mode === "free") {
    return [
      "🧓 키오스크 연습실 · 자유 연습",
      `${input.kiosk.name} 주문 화면을 처음부터 끝까지 눌러봤어요.`,
      `걸린 시간 ${time}`,
      url,
    ].join("\n");
  }
  const badge = badgeFor(input.hintsUsed, input.wrongTaps);
  const ratio = independentRatio(input.steps, input.hintsUsed, input.wrongTaps);
  return [
    "🧓 키오스크 연습실",
    `미션 "${input.kiosk.mission}" 성공!`,
    `걸린 시간 ${time} · 혼자서 맞춘 비율 ${ratio}%`,
    `힌트 ${input.hintsUsed}번 · 실수 ${input.wrongTaps}번`,
    `${badge.emoji} ${badge.label}`,
    url,
  ].join("\n");
}

/** 진행 표시용: 현재 화면 기준 단계 번호(1부터) */
export function stepNumber(index: number, total: number): number {
  return Math.min(total, Math.max(1, index + 1));
}
