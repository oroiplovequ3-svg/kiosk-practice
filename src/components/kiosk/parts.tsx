"use client";

import type { ReactNode } from "react";
import { KIOSK_LOOK, won, type KioskId, type ReceiptLine } from "@/lib/kiosk-data";

/** 가격 표기 (예: 1,500원) */
export function Price({ value, className = "" }: { value: number; className?: string }) {
  return <span className={className}>{won(value)}</span>;
}

/** 정답 버튼 위에 붙는 작은 말풍선 */
export function HintBadge() {
  return (
    <span className="hint-badge">👈 여기를 눌러요</span>
  );
}

/** 힌트가 켜졌을 때 노란 테두리로 반짝이게 하는 클래스 */
export function hintClass(on: boolean) {
  return on ? "hint-ring" : "";
}

/** 화면 가운데 뜨는 팝업 (실제 키오스크 모달처럼) */
export function ModalOverlay({
  children,
  dock = "center",
}: {
  children: ReactNode;
  dock?: "center" | "bottom";
}) {
  return (
    <div
      className={[
        "absolute inset-0 z-30 flex flex-col bg-black/55",
        dock === "bottom" ? "justify-end p-0" : "justify-center px-3 py-4",
      ].join(" ")}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={[
          "animate-pop overflow-hidden bg-white shadow-[0_24px_60px_rgba(0,0,0,.55)]",
          dock === "bottom" ? "rounded-t-[18px]" : "rounded-[16px]",
        ].join(" ")}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalTitle({
  title,
  subline,
  color = "#141414",
  bar,
}: {
  title: string;
  subline?: string;
  color?: string;
  bar?: string;
}) {
  return (
    <div className="border-b border-black/10 px-4 pb-2.5 pt-3">
      {bar ? <span className="mb-1.5 block h-1 w-9 rounded-full" style={{ background: bar }} /> : null}
      <p className="text-[17px] font-black leading-tight" style={{ color }}>
        {title}
      </p>
      {subline ? <p className="mt-0.5 text-[12px] font-semibold text-black/55">{subline}</p> : null}
    </div>
  );
}

/** 아래에서 올라오는 장바구니 시트 */
export function CartSheet({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 animate-sheet">
      <div className="rounded-t-[18px] bg-white shadow-[0_-12px_36px_rgba(0,0,0,.35)]">
        <div className="flex justify-center pt-2" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-black/15" />
        </div>
        {children}
      </div>
    </div>
  );
}

/** 카드 투입구 그림 */
export function CardSlot({ amount, kioskId }: { amount: number; kioskId: KioskId }) {
  const look = KIOSK_LOOK[kioskId];
  return (
    <svg
      viewBox="0 0 260 206"
      role="img"
      aria-label="카드 투입구 그림"
      className="mx-auto w-[232px]"
    >
      <defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#353A43" />
          <stop offset="100%" stopColor="#17191E" />
        </linearGradient>
        <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4B77E8" />
          <stop offset="100%" stopColor="#22409E" />
        </linearGradient>
        <clipPath id="slotclip">
          <rect x="28" y="0" width="204" height="136" />
        </clipPath>
      </defs>
      <rect x="28" y="8" width="204" height="160" rx="16" fill="url(#body)" />
      <rect x="44" y="22" width="172" height="84" rx="9" fill="#0E1013" />
      <text x="130" y="41" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#9AA4B8">
        결제 금액
      </text>
      <text x="130" y="68" textAnchor="middle" fontSize="23" fontWeight="900" fill="#FFFFFF">
        {won(amount)}
      </text>
      <text x="130" y="91" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={look.header}>
        카드를 넣어 주세요
      </text>

      <rect x="44" y="120" width="172" height="36" rx="8" fill="#2A2E36" />
      <g clipPath="url(#slotclip)">
        <g transform="rotate(-8 131 140)">
          <rect x="82" y="112" width="98" height="62" rx="6" fill="url(#card)" stroke="#12296E" strokeWidth="2" />
          <rect x="91" y="122" width="19" height="14" rx="2" fill="#FFD34D" />
          <rect x="91" y="149" width="52" height="5" rx="2.5" fill="#DCE5FF" opacity="0.85" />
        </g>
      </g>
      <rect x="52" y="132" width="156" height="9" rx="4.5" fill="#06070A" />
      <rect x="52" y="141" width="156" height="3" rx="1.5" fill="#5A616F" />
      <text x="130" y="193" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#4A5568">
        ↓ 카드 투입구에 넣어요
      </text>
    </svg>
  );
}

/** 메뉴 아래 작은 안내 줄 (실제 키오스크의 공지 문구) */
export function MenuNotice({
  lines,
  color = "#6B6B6B",
  border = "rgba(0,0,0,.12)",
}: {
  lines: string[];
  color?: string;
  border?: string;
}) {
  return (
    <div className="mt-2 rounded-lg border border-dashed px-2 py-1.5" style={{ borderColor: border }}>
      {lines.map((line) => (
        <p key={line} className="text-[9.5px] font-semibold leading-[1.5]" style={{ color }}>
          · {line}
        </p>
      ))}
    </div>
  );
}

/** 카드 결제 화면 아래: 순서 안내 */
export function PaySteps({ steps }: { steps: string[] }) {
  return (
    <div className="mt-2 rounded-xl bg-white px-3 py-2 shadow-sm">
      <p className="text-[10.5px] font-black text-black/55">이렇게 하면 돼요</p>
      <ol className="mt-1 space-y-1">
        {steps.map((step, i) => (
          <li key={step} className="flex items-start gap-1.5">
            <span className="mt-[1px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-black/80 text-[9px] font-black text-white">
              {i + 1}
            </span>
            <span className="text-[11px] font-semibold leading-snug text-black/60">{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 결제 완료 · 영수증 · 번호표 화면 (키오스크 화면 안) */
export function DonePanel({
  kioskId,
  lines,
  total,
  ticketNumber,
  tableNote,
  practice,
}: {
  kioskId: KioskId;
  lines: ReceiptLine[];
  total: number;
  ticketNumber: string;
  tableNote: string;
  practice: string;
}) {
  const look = KIOSK_LOOK[kioskId];
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#EFEFEF] px-3 py-3" data-testid="done-screen">
      <div className="flex items-center justify-center gap-2 rounded-xl px-3 py-2.5" style={{ background: look.header }}>
        <span className="text-[19px] leading-none" style={{ color: look.headerText }} aria-hidden="true">
          ✓
        </span>
        <p className="text-[17px] font-black tracking-tight" style={{ color: look.headerText }}>
          결제가 완료되었습니다
        </p>
      </div>

      <div className="mt-2 rounded-xl bg-white px-3.5 py-3 shadow-sm">
        <p className="text-center text-[11px] font-black tracking-[0.35em] text-black/40">RECEIPT</p>
        <p className="mt-0.5 text-center text-[12px] font-bold text-black/55">주문번호 2026-1201-{ticketNumber}</p>
        <ul className="mt-2 border-t border-dashed border-black/20 pt-1.5">
          {lines.length === 0 ? (
            <li className="py-1.5 text-[13px] font-semibold text-black/50">담은 메뉴가 없어요.</li>
          ) : null}
          {lines.map((line) => (
            <li key={line.name} className="flex items-baseline justify-between gap-2 py-1">
              <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-[#1B1B1B]">
                {line.name}
                <span className="ml-1 text-[11px] font-semibold text-black/45">× {line.qty}</span>
              </span>
              <span className="shrink-0 text-[13px] font-extrabold text-[#1B1B1B]">
                {won(line.price * line.qty)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-1.5 flex items-baseline justify-between border-t border-black/70 pt-1.5">
          <span className="text-[13px] font-black text-[#1B1B1B]">합계</span>
          <span className="text-[19px] font-black text-[#1B1B1B]" data-testid="cart-total">
            {won(total)}
          </span>
        </div>
      </div>

      <div className="mt-2 rounded-xl border-2 border-dashed border-black/30 bg-[#FFF8DF] px-3 py-3 text-center">
        <p className="text-[12px] font-extrabold tracking-[0.2em] text-black/55">대기 번호</p>
        <p className="mt-0.5 text-[54px] font-black leading-none tracking-tighter text-[#141414]" data-testid="ticket-number">
          {ticketNumber}
        </p>
        <p className="mt-1 text-[12px] font-bold leading-snug text-black/60">{tableNote}</p>
      </div>

      <p className="mt-auto pt-2 text-center text-[11px] font-semibold leading-snug text-black/40">
        {practice}
      </p>
    </div>
  );
}

/** 업종별 상단 헤더 (실제 매장 키오스크처럼 브랜드 바 + 상태) */
export function KioskTopBar({
  kioskId,
  brand,
  tagline,
  status,
  notice,
}: {
  kioskId: KioskId;
  brand: string;
  tagline: string;
  status?: string;
  notice?: string;
}) {
  const look = KIOSK_LOOK[kioskId];
  return (
    <div className="shrink-0" style={{ background: look.header, color: look.headerText }}>
      <div className="flex items-center gap-2 px-3 pb-1.5 pt-2">
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-black leading-none tracking-tight">{brand}</p>
          <p className="mt-0.5 text-[10px] font-bold leading-none opacity-75">{tagline}</p>
        </div>
        {status ? (
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-black"
            style={{ background: look.headerText, color: look.header }}
          >
            {status}
          </span>
        ) : null}
        <span className="text-[10px] font-bold opacity-70">{notice}</span>
      </div>
    </div>
  );
}
