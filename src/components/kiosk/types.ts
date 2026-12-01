import type { Choice, MenuItem, ReceiptLine, Screen } from "@/lib/kiosk-data";
import type { Mode } from "@/lib/engine";

export type KioskViewProps = {
  screen: Screen;
  /** 모달·장바구니 뒤에 깔리는 메뉴 화면 */
  backdrop: Screen | null;
  menu: Extract<Screen, { kind: "menu" }>;
  step: number;
  tab: string;
  cart: Record<string, number>;
  hintOn: boolean;
  mode: Mode;
  orderLines: ReceiptLine[];
  orderTotal: number;
  orderCount: number;
  /** 미션에 맞게 다 담았는지 (하단 결제 버튼 강조) */
  ctaReady: boolean;
  onChoice: (c: Choice) => void;
  onCta: () => void;
  onItem: (i: MenuItem) => void;
  onQty: (i: MenuItem, d: number) => void;
  onTab: (id: string) => void;
  onCardInsert: () => void;
  onCardHelp: () => void;
};

export function itemsInCategory(items: MenuItem[], categoryId?: string): MenuItem[] {
  if (!categoryId) return items;
  return items.filter((item) => item.category === categoryId);
}
