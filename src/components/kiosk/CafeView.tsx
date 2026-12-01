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

const look = KIOSK_LOOK.cafe;

const TINT: Record<string, string> = {
  rec: "#FFF3C4",
  ice: "#E6F0FF",
  hot: "#FFE8D6",
  ade: "#E4F8EA",
  dessert: "#F4E9FF",
};

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

export default function CafeView(p: KioskViewProps) {
  const s = p.screen;
  const locked = s.kind === "modal" || s.kind === "cart";
  const base = locked ? (p.backdrop ?? p.menu) : s;

  return (
    <div className="relative flex min-h-0 flex-1 flex-col" style={{ background: look.body }}>
      <KioskTopBar
        kioskId="cafe"
        brand="COFFEE"
        tagline="커피 전문점 · 오전 7시 ~ 밤 10시"
        status={p.step >= 1 ? "포장" : undefined}
        notice="KIOSK"
      />

      {base.kind === "mode" ? (
        <ModeBody p={p} choices={base.choices} question={base.question} />
      ) : null}

      {base.kind === "menu" ? (
        <MenuBody p={p} inert={locked} />
      ) : null}

      {base.kind === "card" ? <CardBody p={p} amount={s.kind === "card" ? (s.dynamic ? p.orderTotal : s.amount ?? 0) : 0} /> : null}

      {base.kind === "done" ? (
        <DonePanel
          kioskId="cafe"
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

/* ── ① 매장 / 포장 ─────────────────────────────────────────── */
function ModeBody({ p, choices, question }: { p: KioskViewProps; choices: Choice[]; question: string }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col px-3 pb-3 pt-3">
      <div className="rounded-xl bg-white/80 px-3 py-2 text-center shadow-sm">
        <p className="text-[13px] font-extrabold leading-snug text-[#141414]">{question}</p>
        <p className="mt-0.5 text-[10.5px] font-bold text-black/45">터치해서 골라 주세요</p>
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <div className="grid gap-2.5">
          {choices.map((choice) => {
            const hint = p.hintOn && !!choice.isTarget;
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`choice-${choice.id}`}
                onClick={() => p.onChoice(choice)}
                className={cx(
                  "relative flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-black/10 bg-white py-6 active:brightness-95",
                  hintClass(hint),
                )}
              >
                <span className="text-[38px] leading-none" aria-hidden="true">
                  {choice.emoji}
                </span>
                <span className="mt-1 text-[20px] font-black leading-tight text-[#141414]">{choice.label}</span>
                {choice.sub ? (
                  <span className="text-[11.5px] font-semibold text-black/45">{choice.sub}</span>
                ) : null}
                {hint ? <HintBadge /> : null}
              </button>
            );
          })}
        </div>
      </div>
      <MenuNotice
        lines={["매장에서 드시면 테이블 번호를 물어봐요", "포장 주문은 매장 앞에서 번호를 불러 드려요"]}
      />
    </div>
  );
}

/* ── ② 메뉴 그리드 + 하단 장바구니 바 ───────────────────────── */
function MenuBody({ p, inert }: { p: KioskViewProps; inert: boolean }) {
  const menu = p.menu;
  const activeTab = menu.categories.some((c) => c.id === p.tab) ? p.tab : menu.categories[0]?.id;
  const shown = itemsInCategory(menu.items, activeTab);
  const activeMeta = menu.categories.find((c) => c.id === activeTab);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-black/10 bg-white px-2 py-1.5 no-scrollbar">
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
                "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-[12px] font-extrabold leading-none transition",
                active ? "text-[#FFD400]" : "text-[#4A4A4A]",
              )}
              style={{ background: active ? "#141414" : "#F1F1F1" }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className={cx("flex min-h-0 flex-1 flex-col overflow-y-auto px-2 py-2 no-scrollbar", inert && "pointer-events-none")}>
        <div className="mb-1.5 flex items-baseline justify-between px-0.5">
          <p className="text-[11px] font-black text-black/70">{activeMeta?.label}</p>
          <p className="text-[10px] font-semibold text-black/35">{shown.length}개 메뉴</p>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {shown.map((item) => (
            <MenuCard key={item.id} item={item} hint={p.hintOn && !!item.isTarget} onTap={() => p.onItem(item)} />
          ))}
        </div>
        <div className="mt-auto pt-2">
          <MenuNotice
            lines={[
              "포장 주문은 매장 앞에서 번호를 불러 드려요",
              "화면을 오래 두면 처음 화면으로 돌아가요",
            ]}
          />
        </div>
        <div className="h-1" />
      </div>

      <CartBar p={p} />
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
        "relative flex flex-col overflow-hidden rounded-[10px] border border-black/10 bg-white text-left shadow-[0_1px_3px_rgba(0,0,0,.07)] active:brightness-95",
        hintClass(hint),
      )}
    >
      <span
        className="relative flex h-[72px] items-center justify-center"
        style={{ background: TINT[item.category] ?? "#F2F2F2" }}
      >
        <span className="text-[32px] leading-none" aria-hidden="true">
          {item.emoji}
        </span>
        {item.badge ? (
          <span className="absolute left-1 top-1 rounded-[3px] bg-[#141414] px-1 py-[1px] text-[8px] font-black leading-tight tracking-tight text-[#FFD400]">
            {item.badge}
          </span>
        ) : null}
        {item.soldOut ? (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[11px] font-black text-white">
            품절
          </span>
        ) : null}
      </span>
      <span className="flex flex-1 flex-col px-1.5 pb-1.5 pt-1">
        <span className="line-clamp-2 break-keep text-[12.5px] font-bold leading-[1.22] text-[#141414]">
          {item.name}
        </span>
        <span className="mt-0.5 line-clamp-1 text-[9.5px] font-semibold leading-tight text-black/45">
          {item.desc}
        </span>
        <span className="mt-auto pt-1 text-[13px] font-black text-[#141414]">{won(item.price)}</span>
      </span>
      {hint ? <HintBadge /> : null}
    </button>
  );
}

function CartBar({ p }: { p: KioskViewProps }) {
  const empty = p.orderCount === 0;
  return (
    <div className="shrink-0" style={{ background: look.bar }}>
      <div className="flex items-center gap-2 px-2.5 py-2">
        <div className="min-w-0 flex-1" style={{ color: look.barText }}>
          <p className="text-[9.5px] font-bold opacity-70">담은 상품 {p.orderCount}개</p>
          <p className="text-[15px] font-black leading-tight">{won(p.orderTotal)}</p>
        </div>
        <span
          className={cx(
            "rounded-md px-3 py-2 text-[13px] font-black leading-none",
            empty ? "opacity-35" : "",
          )}
          style={{ background: look.header, color: look.headerText }}
        >
          결제하기
        </span>
      </div>
    </div>
  );
}

/* ── ③ 옵션 · 포인트 팝업 ───────────────────────────────── */
function ModalBody({ p }: { p: KioskViewProps }) {
  const s = p.screen;
  if (s.kind !== "modal") return null;
  const dock = s.variant === "option" || s.variant === "ask" ? "bottom" : "center";

  return (
    <ModalOverlay dock={dock}>
      <ModalTitle title={s.title} subline={s.subline} bar="#FFD400" />
      {s.body ? (
        <p className="px-4 pt-2 text-[11.5px] font-semibold leading-snug text-black/55">{s.body}</p>
      ) : null}
      <div className={s.variant === "option" ? "mt-1" : "mt-1.5 px-3"}>
        {s.choices.map((choice) => {
          const hint = p.hintOn && !!choice.isTarget;
          return (
            <button
              key={choice.id}
              type="button"
              data-testid={`choice-${choice.id}`}
              onClick={() => p.onChoice(choice)}
              className={cx(
                "relative flex w-full items-center gap-2.5 border-black/[.07] px-4 py-2.5 text-left active:bg-black/[.04]",
                s.variant === "option" ? "border-t" : "mb-1.5 rounded-lg border-2",
                hintClass(hint),
              )}
            >
              {choice.emoji ? (
                <span className="text-[20px] leading-none" aria-hidden="true">
                  {choice.emoji}
                </span>
              ) : (
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border-2 border-black/25 text-[11px] font-black text-transparent"
                  aria-hidden="true"
                >
                  ✓
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-extrabold leading-tight text-[#141414]">{choice.label}</span>
                {choice.sub ? (
                  <span className="block text-[10.5px] font-semibold leading-tight text-black/45">{choice.sub}</span>
                ) : null}
              </span>
              {choice.price !== undefined ? (
                <span className="shrink-0 text-[12.5px] font-black text-[#141414]">+{won(choice.price)}</span>
              ) : null}
              {hint ? <HintBadge /> : null}
            </button>
          );
        })}
      </div>

      {s.footer ? (
        <div className="mt-2 flex gap-2 border-t border-black/10 bg-[#FAFAFA] px-2.5 pb-3 pt-2.5">
          {s.footer.map((choice) => (
            <FooterButton
              key={choice.id}
              choice={choice}
              hint={p.hintOn && !!choice.isTarget}
              onClick={() => p.onChoice(choice)}
            />
          ))}
        </div>
      ) : (
        <div className="h-2" />
      )}
    </ModalOverlay>
  );
}

function FooterButton({ choice, hint, onClick }: { choice: Choice; hint: boolean; onClick: () => void }) {
  const primary = choice.isTarget || choice.tone === "cta";
  return (
    <button
      type="button"
      data-testid={`choice-${choice.id}`}
      onClick={onClick}
      className={cx(
        "relative min-h-[46px] flex-1 rounded-lg px-2 py-2 text-[14px] font-black leading-tight active:brightness-95",
        primary ? "border-2 border-[#D8AE00]" : "border-2 border-black/15 bg-white text-[#141414]",
        hintClass(hint),
      )}
      style={primary ? { background: look.header, color: look.headerText } : undefined}
    >
      {choice.label}
      {choice.sub ? (
        <span className={cx("mt-0.5 block text-[9.5px] font-bold", primary ? "opacity-70" : "text-black/40")}>
          {choice.sub}
        </span>
      ) : null}
      {hint ? <HintBadge /> : null}
    </button>
  );
}

/* ── ④ 장바구니 시트 ───────────────────────────────────── */
function CartBody({ p }: { p: KioskViewProps }) {
  const s = p.screen;
  if (s.kind !== "cart") return null;
  return (
    <>
      <div className="absolute inset-0 z-20 bg-black/30" aria-hidden="true" />
      <CartSheet>
        <div className="px-4 pb-2 pt-1">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px] font-black text-[#141414]">{s.title ?? "장바구니"}</p>
            <p className="text-[10.5px] font-bold text-black/45">담은 상품 {p.orderCount}개</p>
          </div>
          <ul className="mt-1 divide-y divide-black/[.07] border-t border-black/10">
            {p.orderLines.length === 0 ? (
              <li className="py-3 text-[12px] font-semibold text-black/45">담은 메뉴가 없어요.</li>
            ) : null}
            {p.orderLines.map((line) => (
              <li key={line.name} className="flex items-baseline justify-between gap-2 py-2">
                <span className="min-w-0 flex-1 text-[13px] font-extrabold leading-tight text-[#141414]">
                  {line.name}
                  <span className="ml-1 text-[11px] font-bold text-black/40">× {line.qty}</span>
                </span>
                <span className="shrink-0 text-[13px] font-black text-[#141414]">
                  {won(line.price * line.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-1 flex items-baseline justify-between border-t-2 border-[#141414] pt-2">
            <span className="text-[12.5px] font-black text-[#141414]">합계</span>
            <span className="text-[20px] font-black text-[#141414]" data-testid="cart-total">
              {won(p.orderTotal)}
            </span>
          </div>
        </div>
        <div className="flex gap-2 border-t border-black/10 bg-[#FAFAFA] px-2.5 pb-3 pt-2.5">
          {s.choices.map((choice) => (
            <FooterButton
              key={choice.id}
              choice={choice}
              hint={p.hintOn && !!choice.isTarget}
              onClick={() => p.onChoice(choice)}
            />
          ))}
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
        <p className="text-[28px] font-black leading-tight text-[#141414]">{won(amount)}</p>
        <CardSlot amount={amount} kioskId="cafe" />
        <p className="mt-1 text-[13px] font-extrabold leading-snug text-[#141414]">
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
        className={cx(
          "relative mt-3 min-h-[52px] w-full rounded-lg text-[15px] font-black active:brightness-95",
          hintClass(p.hintOn),
        )}
        style={{ background: look.header, color: look.headerText, border: "2px solid #D8AE00" }}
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
