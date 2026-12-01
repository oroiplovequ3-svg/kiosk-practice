"use client";

import { KIOSK_LOOK, won, type Choice, type MenuItem } from "@/lib/kiosk-data";
import {
  CardSlot,
  CartSheet,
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

const look = KIOSK_LOOK.burger;
const RED = "#B3121B";

const TINT: Record<string, string> = {
  rec: "#FFE9E4",
  burger: "#FFF1D6",
  set: "#FFEBCD",
  side: "#FFF6DC",
  drink: "#E7F3FF",
};

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

export default function BurgerView(p: KioskViewProps) {
  const s = p.screen;
  const locked = s.kind === "modal" || s.kind === "cart";
  const base = locked ? (p.backdrop ?? p.menu) : s;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col" style={{ background: look.body }}>
      <KioskTopBar
        kioskId="burger"
        brand="BURGER"
        tagline="버거 가게 · 오전 10시 ~ 밤 11시"
        status={p.step >= 1 ? "매장 식사" : undefined}
        notice="KIOSK"
      />

      {base.kind === "mode" ? <ModeBody p={p} choices={base.choices} question={base.question} /> : null}
      {base.kind === "menu" ? <MenuBody p={p} inert={locked} /> : null}
      {base.kind === "card" ? <CardBody p={p} amount={base.dynamic ? p.orderTotal : base.amount ?? 0} /> : null}
      {base.kind === "done" ? (
        <DonePanel
          kioskId="burger"
          lines={base.dynamic ? p.orderLines : base.lines ?? []}
          total={base.dynamic ? p.orderTotal : base.total ?? 0}
          ticketNumber={base.ticketNumber}
          tableNote={base.tableNote}
          practice="연습 화면이라 실제 결제는 없었어요."
        />
      ) : null}

      {s.kind === "modal" ? <ModalBody p={p} /> : null}
      {s.kind === "cart" ? <CartBody p={p} /> : null}
    </div>
  );
}

/* ── ① 매장 식사 / 포장 주문 ─────────────────────────────── */
function ModeBody({ p, choices, question }: { p: KioskViewProps; choices: Choice[]; question: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 pb-3 pt-3">
      <p className="text-center text-[13.5px] font-extrabold text-[#241E19]">{question}</p>
      <p className="mt-0.5 text-center text-[10.5px] font-bold text-black/45">원하는 곳을 눌러 주세요</p>
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <div className="grid grid-cols-2 gap-2.5">
          {choices.map((choice) => {
            const hint = p.hintOn && !!choice.isTarget;
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`choice-${choice.id}`}
                onClick={() => p.onChoice(choice)}
                className={cx(
                  "relative flex min-h-[190px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-black/10 bg-white py-6 active:brightness-95",
                  hintClass(hint),
                )}
              >
                <span className="text-[44px] leading-none" aria-hidden="true">
                  {choice.emoji}
                </span>
                <span className="text-[18px] font-black leading-tight text-[#241E19]">{choice.label}</span>
                {choice.sub ? (
                  <span className="max-w-[120px] text-center text-[10.5px] font-semibold leading-snug text-black/45">
                    {choice.sub}
                  </span>
                ) : null}
                {hint ? <HintBadge /> : null}
              </button>
            );
          })}
        </div>
      </div>
      <MenuNotice
        lines={["매장 식사는 번호표를 받아 자리에 앉아요", "포장 주문은 카운터에서 받아요"]}
        color="#7A6A58"
        border="rgba(0,0,0,.14)"
      />
    </div>
  );
}

/* ── ② 왼쪽 카테고리 + 오른쪽 메뉴 그리드 ──────────────── */
function MenuBody({ p, inert }: { p: KioskViewProps; inert: boolean }) {
  const menu = p.menu;
  const activeTab = menu.categories.some((c) => c.id === p.tab) ? p.tab : menu.categories[0]?.id;
  const shown = itemsInCategory(menu.items, activeTab);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        <div className={cx("w-[74px] shrink-0 self-stretch bg-[#EDE9E3]", inert && "pointer-events-none")}>
        <nav
          className="flex h-full w-full flex-col overflow-y-auto border-r border-black/10 no-scrollbar"
          aria-label="메뉴 종류"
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
                  "relative shrink-0 border-b border-black/[.06] px-1 py-3 text-[11.5px] font-extrabold leading-tight transition",
                  active ? "bg-white text-[#B3121B]" : "text-[#5B5B5B]",
                )}
              >
                {active ? (
                  <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: RED }} />
                ) : null}
                {cat.label}
              </button>
            );
          })}
        </nav>
        </div>

        <div className={cx("flex min-h-0 flex-1 flex-col overflow-y-auto p-1.5 no-scrollbar", inert && "pointer-events-none")}>
          <div className="mb-1 flex items-baseline justify-between px-0.5">
            <p className="text-[10.5px] font-black text-black/65">
              {menu.categories.find((c) => c.id === activeTab)?.label}
            </p>
            <p className="text-[9.5px] font-semibold text-black/35">{shown.length}개</p>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {shown.map((item) => (
              <MenuCard key={item.id} item={item} hint={p.hintOn && !!item.isTarget} onTap={() => p.onItem(item)} />
            ))}
          </div>
          <div className="mt-auto pt-2">
            <MenuNotice
              lines={["세트를 고르면 감자튀김과 음료를 바로 골라요", "주문 완료 후 번호표를 받아 자리에 앉아요"]}
              color="#7A6A58"
              border="rgba(0,0,0,.14)"
            />
          </div>
          <div className="h-1" />
        </div>
      </div>

      <OrderBar p={p} />
    </div>
  );
}

function MenuCard({ item, hint, onTap }: { item: MenuItem; hint: boolean; onTap: () => void }) {
  return (
    <button
      type="button"
      data-testid={`tile-${item.id}`}
      onClick={onTap}
      className={cx(
        "relative flex flex-col overflow-hidden rounded-[9px] border border-black/10 bg-white text-left shadow-[0_1px_3px_rgba(0,0,0,.07)] active:brightness-95",
        hintClass(hint),
      )}
    >
      <span
        className="relative flex h-[80px] items-center justify-center"
        style={{ background: TINT[item.category] ?? "#F2F2F2" }}
      >
        <span className="text-[34px] leading-none" aria-hidden="true">
          {item.emoji}
        </span>
        {item.badge ? (
          <span
            className="absolute left-1 top-1 rounded-[3px] px-1 py-[1px] text-[8px] font-black leading-tight tracking-tight text-white"
            style={{ background: RED }}
          >
            {item.badge}
          </span>
        ) : null}
        {item.soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-black text-white">
            품절
          </span>
        ) : null}
      </span>
      <span className="flex flex-1 flex-col px-1.5 pb-2 pt-1.5">
        <span className="line-clamp-2 break-keep text-[12.5px] font-bold leading-[1.22] text-[#241E19]">
          {item.name}
        </span>
        <span className="mt-0.5 line-clamp-1 text-[10px] font-semibold leading-tight text-black/45">
          {item.desc}
        </span>
        <span className="mt-auto pt-1 text-[13px] font-black text-[#241E19]">{won(item.price)}</span>
      </span>
      {hint ? <HintBadge /> : null}
    </button>
  );
}

function OrderBar({ p }: { p: KioskViewProps }) {
  const empty = p.orderCount === 0;
  return (
    <div className="shrink-0 border-t-2 border-black/10 bg-white px-2.5 py-1.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] font-bold text-black/45">주문 내역 {p.orderCount}개</p>
          <p className="text-[16px] font-black leading-tight text-[#241E19]">{won(p.orderTotal)}</p>
        </div>
        <span
          className={cx("rounded-md px-3 py-2 text-[12.5px] font-black leading-none text-white", empty && "opacity-35")}
          style={{ background: RED }}
        >
          주문하기
        </span>
      </div>
    </div>
  );
}

/* ── ③ 팝업 (단품/세트 · 사이드 · 음료 · 추가 권유) ───────── */
function ModalBody({ p }: { p: KioskViewProps }) {
  const s = p.screen;
  if (s.kind !== "modal") return null;
  const cards = s.variant === "cards";

  return (
    <ModalOverlay dock="center">
      <ModalTitle title={s.title} subline={s.subline} bar={RED} />
      <div className="px-3 py-2.5">
        {cards ? (
          <div className="grid gap-2">
            {s.choices.map((choice) => {
              const hint = p.hintOn && !!choice.isTarget;
              return (
                <button
                  key={choice.id}
                  type="button"
                  data-testid={`choice-${choice.id}`}
                  onClick={() => p.onChoice(choice)}
                  className={cx(
                    "relative flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-left active:brightness-95",
                    choice.isTarget ? "border-[#7E0C13]" : "border-black/10 bg-white",
                    hintClass(hint),
                  )}
                  style={choice.isTarget ? { background: RED, color: "#FFFFFF" } : undefined}
                >
                  <span className="min-w-0 flex-1">
                    {choice.tag ? (
                      <span className="mb-0.5 inline-block rounded bg-[#FFD400] px-1 py-[1px] text-[8.5px] font-black text-[#3A2A00]">
                        {choice.tag}
                      </span>
                    ) : null}
                    <span className="block text-[14px] font-black leading-tight">{choice.label}</span>
                    {choice.include ? (
                      <span
                        className={cx(
                          "mt-0.5 block text-[10px] font-semibold leading-snug",
                          choice.isTarget ? "text-white/80" : "text-black/45",
                        )}
                      >
                        {choice.include}
                      </span>
                    ) : null}
                  </span>
                  {choice.priceText ? (
                    <span className="shrink-0 text-[14px] font-black">{choice.priceText}</span>
                  ) : null}
                  {hint ? <HintBadge /> : null}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-1.5">
            {s.choices.map((choice) => {
              const hint = p.hintOn && !!choice.isTarget;
              return (
                <button
                  key={choice.id}
                  type="button"
                  data-testid={`choice-${choice.id}`}
                  onClick={() => p.onChoice(choice)}
                  className={cx(
                    "relative flex items-center gap-2.5 rounded-lg border-2 border-black/10 bg-white px-3 py-2.5 text-left active:brightness-95",
                    hintClass(hint),
                  )}
                >
                  {choice.emoji ? (
                    <span className="text-[22px] leading-none" aria-hidden="true">
                      {choice.emoji}
                    </span>
                  ) : null}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-extrabold leading-tight text-[#241E19]">
                      {choice.label}
                    </span>
                    {choice.sub ? (
                      <span className="block text-[10.5px] font-semibold leading-tight text-black/45">{choice.sub}</span>
                    ) : null}
                  </span>
                  {choice.priceText ? (
                    <span className="shrink-0 text-[12px] font-black text-[#241E19]">{choice.priceText}</span>
                  ) : null}
                  {choice.tag ? (
                    <span className="shrink-0 rounded bg-[#FFE9E4] px-1 py-[1px] text-[8.5px] font-black text-[#B3121B]">
                      {choice.tag}
                    </span>
                  ) : null}
                  {hint ? <HintBadge /> : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </ModalOverlay>
  );
}

/* ── ④ 주문 내역 시트 ─────────────────────────────────── */
function CartBody({ p }: { p: KioskViewProps }) {
  const s = p.screen;
  if (s.kind !== "cart") return null;
  const lines = s.dynamic ? p.orderLines : s.lines ?? [];
  const total = s.dynamic ? p.orderTotal : s.total ?? 0;

  return (
    <>
      <div className="absolute inset-0 z-20 bg-black/30" aria-hidden="true" />
      <CartSheet>
        <div className="px-4 pb-2 pt-1">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px] font-black text-[#241E19]">{s.title ?? "주문 내역"}</p>
            <p className="text-[10.5px] font-bold text-black/45">총 {p.orderCount}개</p>
          </div>
          <ul className="mt-1 divide-y divide-black/[.07] border-t border-black/10">
            {lines.map((line) => (
              <li key={line.name} className="flex items-baseline justify-between gap-2 py-1.5">
                <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight text-[#241E19]">
                  {line.name}
                  <span className="ml-1 text-[11px] font-bold text-black/40">× {line.qty}</span>
                </span>
                <span className="shrink-0 text-[12.5px] font-black text-[#241E19]">
                  {won(line.price * line.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex items-baseline justify-between border-t-2 border-[#241E19] pt-2">
            <span className="text-[12.5px] font-black text-[#241E19]">합계</span>
            <span className="text-[20px] font-black text-[#241E19]" data-testid="cart-total">
              {won(total)}
            </span>
          </div>
        </div>
        <div className="flex gap-2 border-t border-black/10 bg-[#FAFAFA] px-2.5 pb-3 pt-2.5">
          {s.choices.map((choice) => {
            const primary = choice.isTarget;
            const hint = p.hintOn && !!choice.isTarget;
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`choice-${choice.id}`}
                onClick={() => p.onChoice(choice)}
                className={cx(
                  "relative min-h-[48px] flex-1 rounded-lg border-2 px-2 py-2 text-[14px] font-black leading-tight active:brightness-95",
                  primary ? "border-[#7E0C13] text-white" : "border-black/15 bg-white text-[#241E19]",
                  hintClass(hint),
                )}
                style={primary ? { background: RED } : undefined}
              >
                {choice.label}
                {choice.sub ? (
                  <span className={cx("mt-0.5 block text-[9.5px] font-bold", primary ? "text-white/75" : "text-black/40")}>
                    {choice.sub}
                  </span>
                ) : null}
                {hint ? <HintBadge /> : null}
              </button>
            );
          })}
        </div>
      </CartSheet>
    </>
  );
}

/* ── ⑤ 카드 결제 ──────────────────────────────────────── */
function CardBody({ p, amount }: { p: KioskViewProps; amount: number }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-3 no-scrollbar">
      <div className="rounded-xl bg-white px-3 py-3 text-center shadow-sm">
        <p className="text-[11px] font-extrabold text-black/45">결제할 금액</p>
        <p className="text-[28px] font-black leading-tight text-[#241E19]">{won(amount)}</p>
        <CardSlot amount={amount} kioskId="burger" />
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
        style={{ background: RED, border: "2px solid #7E0C13" }}
      >
        카드 넣었어요
        {p.hintOn ? <HintBadge /> : null}
      </button>
      <button
        type="button"
        data-testid="card-help"
        onClick={p.onCardHelp}
        className="mt-2 w-full rounded-lg border-2 border-black/10 bg-white py-2.5 text-[11.5px] font-bold text-black/55"
      >
        카드가 없어요 (직원에게 말해요)
      </button>
    </div>
  );
}
