"use client";

import { KIOSK_LOOK, won, type Choice, type MenuItem } from "@/lib/kiosk-data";
import {
  CardSlot,
  DonePanel,
  HintBadge,
  KioskTopBar,
  MenuNotice,
  ModalOverlay,
  ModalTitle,
  PaySteps,
  hintClass,
} from "./parts";
import { itemsInCategory, type KioskViewProps } from "./types";

const look = KIOSK_LOOK.bunsik;
const RUST = "#B4401C";

const TINT: Record<string, string> = {
  meal: "#FFE7D2",
  snack: "#FFEFC9",
  extra: "#EAF3DC",
  drink: "#E2F1F8",
};

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

export default function BunsikView(p: KioskViewProps) {
  const s = p.screen;
  const locked = s.kind === "modal";
  const base = locked ? (p.backdrop ?? p.menu) : s;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col" style={{ background: look.body }}>
      <KioskTopBar
        kioskId="bunsik"
        brand="동네 식당"
        tagline="분식 · 한식 · 오전 9시 ~ 밤 9시"
        status="매장 식사"
        notice="무인 주문"
      />

      {base.kind === "menu" ? <MenuBody p={p} inert={locked} /> : null}
      {base.kind === "card" ? <CardBody p={p} amount={base.dynamic ? p.orderTotal : base.amount ?? 0} /> : null}
      {base.kind === "done" ? (
        <DonePanel
          kioskId="bunsik"
          lines={base.dynamic ? p.orderLines : base.lines ?? []}
          total={base.dynamic ? p.orderTotal : base.total ?? 0}
          ticketNumber={base.ticketNumber}
          tableNote={base.tableNote}
          practice="연습 화면이라 실제 결제는 없었어요."
        />
      ) : null}

      {s.kind === "modal" ? <PayModal p={p} /> : null}
    </div>
  );
}

/* ── 메뉴 + 하단 주문내역 ─────────────────────────────── */
function MenuBody({ p, inert }: { p: KioskViewProps; inert: boolean }) {
  const menu = p.menu;
  const activeTab = menu.categories.some((c) => c.id === p.tab) ? p.tab : menu.categories[0]?.id;
  const shown = itemsInCategory(menu.items, activeTab);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cx(
          "flex shrink-0 gap-1 overflow-x-auto border-b border-[#D9CBAE] bg-[#FBF6EA] px-1.5 py-1.5 no-scrollbar",
          inert && "pointer-events-none",
        )}
      >
        {menu.categories.map((cat) => {
          const active = cat.id === activeTab;
          return (
            <button
              key={cat.id}
              type="button"
              data-testid={`tab-${cat.id}`}
              aria-pressed={active}
              onClick={() => p.onTab(cat.id)}
              className={cx(
                "flex-1 shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-[11.5px] font-extrabold leading-none transition",
                active ? "text-white shadow-sm" : "bg-white/70 text-[#6A5A47]",
              )}
              style={active ? { background: RUST } : undefined}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className={cx("flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-2 no-scrollbar", inert && "pointer-events-none")}>
        <div className="grid grid-cols-2 gap-1.5">
          {shown.map((item) => (
            <MenuCard
              key={item.id}
              item={item}
              qty={p.cart[item.id] ?? 0}
              hint={p.hintOn && !!item.isTarget && (p.cart[item.id] ?? 0) === 0}
              onTap={() => p.onItem(item)}
            />
          ))}
        </div>
        <div className="mt-auto pt-2">
          <MenuNotice
            lines={["주문 후 번호표를 받아 자리에 앉아 주세요", "카드 결제만 할 수 있어요"]}
            color="#8A765C"
            border="rgba(120,90,50,.22)"
          />
        </div>
        <div className="h-1" />
      </div>

      <OrderPanel p={p} inert={inert} />
    </div>
  );
}

function MenuCard({ item, qty, hint, onTap }: { item: MenuItem; qty: number; hint: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      data-testid={`tile-${item.id}`}
      onClick={onTap}
      className={cx(
        "relative flex overflow-hidden rounded-[10px] border border-[#E0D3B8] bg-white text-left shadow-[0_1px_3px_rgba(90,60,20,.10)] active:brightness-95",
        hintClass(hint),
      )}
    >
      <span
        className="relative flex w-[72px] shrink-0 items-center justify-center"
        style={{ background: TINT[item.category] ?? "#F4EEE2" }}
      >
        <span className="text-[34px] leading-none" aria-hidden="true">
          {item.emoji}
        </span>
        {item.badge ? (
          <span
            className="absolute left-1 top-1 rounded-[3px] px-1 py-[1px] text-[8px] font-black leading-tight text-white"
            style={{ background: RUST }}
          >
            {item.badge}
          </span>
        ) : null}
        {item.soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[10px] font-black text-white">
            품절
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col px-2 py-2">
        <span className="line-clamp-1 break-keep text-[13.5px] font-extrabold leading-tight text-[#241E19]">
          {item.name}
        </span>
        <span className="mt-0.5 line-clamp-1 text-[10px] font-semibold leading-tight text-black/40">{item.desc}</span>
        <span className="mt-auto text-[13.5px] font-black text-[#241E19]">{won(item.price)}</span>
      </span>
      {qty > 0 ? (
        <span
          className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-black text-white"
          style={{ background: RUST }}
          aria-label={`${item.name} ${qty}개 담김`}
        >
          {qty}
        </span>
      ) : null}
      {hint ? <HintBadge /> : null}
    </button>
  );
}

function OrderPanel({ p, inert }: { p: KioskViewProps; inert: boolean }) {
  const rows = p.menu.items.filter((item) => (p.cart[item.id] ?? 0) > 0);
  return (
    <div className={cx("shrink-0 border-t-2 border-[#D9CBAE] bg-white", inert && "pointer-events-none")}>
      <div className="flex items-center justify-between px-3 pb-0.5 pt-1.5">
        <p className="text-[11px] font-black text-[#241E19]">주문 내역</p>
        <p className="text-[10px] font-bold text-black/45">{p.orderCount}개 담김</p>
      </div>

      {rows.length === 0 ? (
        <p className="px-3 py-3 text-center text-[11px] font-semibold text-black/35">
          메뉴를 눌러 담아 주세요
        </p>
      ) : (
        <ul className="max-h-[112px] overflow-y-auto px-3 no-scrollbar">
          {rows.map((item) => {
            const qty = p.cart[item.id] ?? 0;
            return (
              <li
                key={item.id}
                className="flex items-center gap-1 border-b border-dashed border-[#E8DCC4] py-1 last:border-0"
              >
                <span className="min-w-0 flex-1 truncate text-[12px] font-bold text-[#241E19]">{item.name}</span>
                <button
                  type="button"
                  data-testid={`qty-minus-${item.id}`}
                  onClick={() => p.onQty(item, -1)}
                  aria-label={`${item.name} 하나 빼기`}
                  className="flex h-7 w-7 items-center justify-center rounded border border-[#D9CBAE] bg-[#FBF6EA] text-[15px] font-black leading-none text-[#241E19] active:bg-[#F0E6D2]"
                >
                  −
                </button>
                <span className="w-5 text-center text-[12px] font-black text-[#241E19]" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  data-testid={`qty-plus-${item.id}`}
                  onClick={() => p.onQty(item, 1)}
                  aria-label={`${item.name} 하나 더`}
                  className="flex h-7 w-7 items-center justify-center rounded text-[15px] font-black leading-none text-white active:brightness-95"
                  style={{ background: RUST }}
                >
                  +
                </button>
                <span className="w-[54px] shrink-0 text-right text-[11.5px] font-black text-[#241E19]">
                  {won(item.price * qty)}
                </span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex items-baseline justify-between px-3 pt-1">
        <span className="text-[12px] font-black text-[#241E19]">합계</span>
        <span className="text-[20px] font-black text-[#B4401C]" data-testid="cart-total">
          {won(p.orderTotal)}
        </span>
      </div>

      <button
        type="button"
        data-testid="menu-cta"
        onClick={() => p.onCta()}
        className={cx(
          "relative mx-2 mb-2 mt-1.5 w-[calc(100%-16px)] rounded-lg py-3 text-[15px] font-black text-white active:brightness-95",
          hintClass(p.hintOn && p.ctaReady),
        )}
        style={{ background: p.ctaReady ? RUST : "#B9A891" }}
      >
        결제하기
        {p.hintOn && p.ctaReady ? <HintBadge /> : null}
      </button>
    </div>
  );
}

/* ── 결제수단 팝업 ───────────────────────────────────── */
function PayModal({ p }: { p: KioskViewProps }) {
  const s = p.screen;
  if (s.kind !== "modal") return null;
  return (
    <ModalOverlay dock="center">
      <ModalTitle title={s.title} subline={s.subline} bar={RUST} />
      <div className="grid gap-2 px-3 py-3">
        {s.choices.map((choice: Choice) => {
          const hint = p.hintOn && !!choice.isTarget;
          return (
            <button
              key={choice.id}
              type="button"
              data-testid={`choice-${choice.id}`}
              onClick={() => p.onChoice(choice)}
              className={cx(
                "relative flex items-center gap-3 rounded-xl border-2 px-3 py-3 text-left active:brightness-95",
                choice.isTarget ? "border-[#8A2F13] text-white" : "border-[#E0D3B8] bg-white text-[#241E19]",
                hintClass(hint),
              )}
              style={choice.isTarget ? { background: RUST } : undefined}
            >
              <span className="text-[26px] leading-none" aria-hidden="true">
                {choice.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-black leading-tight">{choice.label}</span>
                <span className={cx("block text-[10.5px] font-semibold", choice.isTarget ? "text-white/80" : "text-black/45")}>
                  {choice.sub}
                </span>
              </span>
              {hint ? <HintBadge /> : null}
            </button>
          );
        })}
      </div>
    </ModalOverlay>
  );
}

/* ── 카드 결제 ───────────────────────────────────────── */
function CardBody({ p, amount }: { p: KioskViewProps; amount: number }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3 no-scrollbar">
      <div className="rounded-xl border border-[#E0D3B8] bg-white px-3 py-3 text-center shadow-sm">
        <p className="text-[11px] font-extrabold text-black/45">결제할 금액</p>
        <p className="text-[28px] font-black leading-tight text-[#241E19]">{won(amount)}</p>
        <CardSlot amount={amount} kioskId="bunsik" />
        <p className="mt-1 text-[13px] font-extrabold leading-snug text-[#241E19]">
          카드를 아래쪽 투입구에 넣어 주세요.
        </p>
        <p className="mt-0.5 text-[10.5px] font-semibold leading-snug text-black/45">
          방향은 상관없어요. 넣고 잠시 기다리면 결제가 돼요.
        </p>
      </div>
      <PaySteps
        steps={["카드를 투입구에 넣어요", "화면에 '결제 중'이 나와요", "결제가 끝나면 카드를 빼요"]}
      />
      <button
        type="button"
        data-testid="card-insert"
        onClick={p.onCardInsert}
        className={cx("relative mt-3 min-h-[52px] w-full rounded-lg text-[15px] font-black text-white active:brightness-95", hintClass(p.hintOn))}
        style={{ background: RUST, border: "2px solid #8A2F13" }}
      >
        카드 넣었어요
        {p.hintOn ? <HintBadge /> : null}
      </button>
      <button
        type="button"
        data-testid="card-help"
        onClick={p.onCardHelp}
        className="mt-2 w-full rounded-lg border-2 border-[#E0D3B8] bg-white py-2.5 text-[11.5px] font-bold text-black/55"
      >
        카드가 없어요 (직원에게 말해요)
      </button>
    </div>
  );
}
