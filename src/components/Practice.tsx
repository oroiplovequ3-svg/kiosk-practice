"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getKiosk,
  menuOf,
  type Choice,
  type KioskId,
  type MenuItem,
  type Screen,
} from "@/lib/kiosk-data";
import {
  badgeFor,
  buildShareText,
  cartCount,
  cartLines,
  formatSeconds,
  independentRatio,
  linesTotal,
  missingMessage,
  requirementMet,
  stepNumber,
  type Mode,
} from "@/lib/engine";
import { speak, stopSpeaking } from "@/lib/speech";
import BunsikView from "./kiosk/BunsikView";
import BurgerView from "./kiosk/BurgerView";
import CafeView from "./kiosk/CafeView";
import type { KioskViewProps } from "./kiosk/types";

const IDLE_HINT_MS = 4000;

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

/** 영수증·주문내역의 총 개수 (세트 구성처럼 0원으로 딸린 줄은 세지 않아요) */
function countOf(lines: { qty: number; price: number }[]): number {
  const paid = lines.filter((line) => line.price > 0).reduce((sum, line) => sum + line.qty, 0);
  const all = lines.reduce((sum, line) => sum + line.qty, 0);
  return paid || all;
}

export default function Practice({
  kioskId,
  mode,
  sound,
  onToggleSound,
  onHome,
  onRestart,
  onPickOther,
}: {
  kioskId: KioskId;
  mode: Mode;
  sound: boolean;
  onToggleSound: () => void;
  onHome: () => void;
  onRestart: () => void;
  onPickOther: () => void;
}) {
  const kiosk = getKiosk(kioskId);
  const screens = kiosk.screens;
  const menu = menuOf(kiosk);
  const items = menu.items;

  const [step, setStep] = useState(0);
  const [hintOn, setHintOn] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [tab, setTab] = useState<string>(menu.categories[0]?.id ?? "");
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAt = useRef<number>(Date.now());

  const screen: Screen = screens[Math.min(step, screens.length - 1)];
  const isDone = screen.kind === "done";

  /* 모달·장바구니 뒤에 깔 메뉴 화면 */
  const backdrop = useMemo(() => {
    for (let i = Math.min(step, screens.length - 1); i >= 0; i--) {
      if (screens[i].kind === "menu") return screens[i];
    }
    return null;
  }, [step, screens]);

  const cartLineItems = useMemo(() => cartLines(cart, items), [cart, items]);
  const staticLines = useMemo(() => {
    if ((screen.kind === "cart" || screen.kind === "done") && !screen.dynamic) return screen.lines ?? [];
    return null;
  }, [screen]);
  const orderLines = staticLines ?? cartLineItems;
  const orderTotal = linesTotal(orderLines);
  const orderCount = staticLines ? countOf(staticLines) : cartCount(cart);

  const ctaReady =
    screen.kind === "menu"
      ? mode === "free"
        ? true
        : requirementMet(cart, screen.requireQty)
      : false;

  /* ── 음성 안내 ── */
  useEffect(() => {
    setHintOn(false);
    setNote(null);
    setShareState("idle");
    if (screen.kind === "menu") setTab(screen.categories[0]?.id ?? "");
    speak(screen.coach, sound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (!isDone) return;
    setFinishedAt((prev) => prev ?? Date.now());
  }, [isDone]);

  useEffect(() => {
    if (isDone) return;
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [isDone]);

  useEffect(() => () => stopSpeaking(), []);

  const markInteraction = useCallback(() => setTick((t) => t + 1), []);

  const applyHint = useCallback(
    (manual: boolean) => {
      if (mode !== "mission" || isDone) return;
      setHintOn(true);
      setNote(screen.hint);
      if (manual) setHintsUsed((n) => n + 1);
      speak(screen.hint, sound);
      if (screen.kind === "menu" && screen.requireQty) {
        const missing = Object.entries(screen.requireQty).find(([id, qty]) => (cart[id] ?? 0) < qty);
        const target = missing ? screen.items.find((item) => item.id === missing[0]) : undefined;
        if (target && target.category !== tab) setTab(target.category);
      }
    },
    [mode, isDone, screen, sound, cart, tab],
  );

  /* 4초 동안 아무것도 누르지 않으면 스스로 힌트를 보여 준다 */
  useEffect(() => {
    if (mode !== "mission" || isDone) return;
    const timer = window.setTimeout(() => applyHint(false), IDLE_HINT_MS);
    return () => window.clearTimeout(timer);
  }, [step, tick, mode, isDone, applyHint]);

  const advance = useCallback(() => {
    setHintOn(false);
    setNote(null);
    if (step + 1 >= screens.length) {
      setFinishedAt((prev) => prev ?? Date.now());
    } else {
      setStep(step + 1);
    }
    markInteraction();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, screens.length, markInteraction]);

  const gentleWrong = useCallback(
    (message: string, penalize = true) => {
      if (penalize) setWrongTaps((n) => n + 1);
      setHintOn(true);
      setNote(message);
      speak(message, sound);
      markInteraction();
    },
    [sound, markInteraction],
  );

  const handleChoice = (choice: Choice) => {
    markInteraction();
    if (mode === "free" || choice.isTarget) {
      advance();
      return;
    }
    gentleWrong(choice.wrong ?? "지금은 다른 버튼이 필요해요. 노란 테두리가 있는 곳을 눌러 보세요.");
  };

  const handleItem = (item: MenuItem) => {
    markInteraction();
    if (item.soldOut) {
      gentleWrong(item.wrong ?? "오늘은 다 팔려서 품절이에요. 다른 메뉴를 골라요.", false);
      return;
    }
    if (screen.kind === "menu" && screen.interaction === "cart") {
      setHintOn(false);
      setCart((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));
      if (mode === "mission" && !item.isTarget && item.wrong) setNote(item.wrong);
      return;
    }
    if (mode === "free" || item.isTarget) {
      setCart((prev) => ({ ...prev, [item.id]: (prev[item.id] ?? 0) + 1 }));
      advance();
      return;
    }
    gentleWrong(item.wrong ?? "오늘 미션과 다른 메뉴예요. 노란 테두리가 있는 곳을 눌러 보세요.");
  };

  const handleQty = (item: MenuItem, delta: number) => {
    markInteraction();
    setHintOn(false);
    setNote(null);
    setCart((prev) => {
      const next = Math.max(0, (prev[item.id] ?? 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[item.id];
      else copy[item.id] = next;
      return copy;
    });
    if (delta > 0 && mode === "mission" && !item.isTarget && item.wrong) setNote(item.wrong);
  };

  const handleCta = () => {
    markInteraction();
    if (screen.kind !== "menu") return;
    const met = mode === "free" ? true : requirementMet(cart, screen.requireQty);
    if (met) {
      advance();
      return;
    }
    gentleWrong(missingMessage(cart, screen.requireQty ?? {}, items), false);
  };

  const elapsed = Math.max(0, Math.round(((finishedAt ?? now) - startedAt.current) / 1000));
  const badge = badgeFor(hintsUsed, wrongTaps);
  const ratio = independentRatio(screens.length - 1, hintsUsed, wrongTaps);
  const shareText = buildShareText({
    mode,
    kiosk,
    seconds: elapsed,
    hintsUsed,
    wrongTaps,
    steps: screens.length - 1,
    url: typeof window !== "undefined" ? window.location.origin : undefined,
  });

  const copyShare = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
      } else {
        const area = document.createElement("textarea");
        area.value = shareText;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setShareState("copied");
    } catch {
      setShareState("failed");
    }
  };

  const viewProps: KioskViewProps = {
    screen,
    backdrop,
    menu,
    step,
    tab,
    cart,
    hintOn,
    mode,
    orderLines,
    orderTotal,
    orderCount,
    ctaReady,
    onChoice: handleChoice,
    onItem: handleItem,
    onQty: handleQty,
    onTab: (id: string) => {
      setTab(id);
      markInteraction();
    },
    onCardInsert: () => {
      markInteraction();
      advance();
    },
    onCardHelp: () =>
      gentleWrong("카드가 없으면 직원에게 말하면 돼요. 오늘은 카드를 넣는 연습을 해 봐요.", false),
    onCta: handleCta,
  };

  const View = kioskId === "cafe" ? CafeView : kioskId === "burger" ? BurgerView : BunsikView;

  return (
    <div
      className={cx(
        "mx-auto flex w-full max-w-[430px] flex-col bg-[#F3EDE3] text-ink",
        isDone ? "min-h-dvh" : "h-dvh overflow-hidden",
      )}
    >
      {/* ── 코치 바: 키오스크 화면 바깥 상단에 고정 ── */}
      <div className="shrink-0 px-2.5 pb-1.5 pt-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (isDone ? onHome() : setConfirmExit(true))}
            data-testid="exit-btn"
            className="flex items-center gap-0.5 rounded-lg border-2 border-[#DCCDBA] bg-white px-2 py-1 text-[12px] font-extrabold text-[#6A5A47] active:bg-[#F3EDE3]"
          >
            <span aria-hidden="true">←</span> 나가기
          </button>
          <span className="min-w-0 flex-1 truncate rounded-lg bg-[#241E19] px-2 py-1 text-[12px] font-extrabold text-[#F6E9CE]">
            <span aria-hidden="true">{kiosk.emoji} </span>
            {kiosk.name}
            <span className="ml-1 font-bold text-[#F6E9CE]/55">· {kiosk.style}</span>
          </span>
          <span className="shrink-0 rounded-lg bg-white px-1.5 py-1 text-[11px] font-black text-[#6A5A47]" data-testid="step-count">
            {stepNumber(step, screens.length)}/{screens.length}
          </span>
          {mode === "mission" && !isDone ? (
            <button
              type="button"
              data-testid="hint-btn"
              onClick={() => {
                markInteraction();
                applyHint(true);
              }}
              className="shrink-0 rounded-lg border-2 border-[#E0A800] bg-[#FFF3BF] px-2 py-1 text-[12px] font-extrabold text-[#5B4400] active:bg-[#FFE9A0]"
            >
              💡 힌트
            </button>
          ) : null}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={sound}
            data-testid="sound-toggle"
            aria-label={sound ? "소리 끄기" : "소리 켜기"}
            className="shrink-0 rounded-lg border-2 border-[#DCCDBA] bg-white px-2 py-1 text-[12px] font-extrabold text-[#6A5A47] active:bg-[#F3EDE3]"
          >
            <span aria-hidden="true">{sound ? "🔊" : "🔇"}</span>
          </button>
        </div>

        <div className="mt-1.5 rounded-xl border-2 border-[#E2D5C0] bg-white px-2.5 py-1.5">
          <p className="flex items-baseline gap-1 text-[10.5px] font-extrabold leading-tight text-[#A2622A]">
            <span aria-hidden="true">🎯</span>
            <span className="min-w-0 truncate">
              {mode === "mission" ? kiosk.mission : "자유 연습 · 마음대로 눌러보세요"}
            </span>
          </p>
          <p className="mt-0.5 text-[14.5px] font-bold leading-[1.35] text-[#241E19]" data-testid="coach-text">
            <span aria-hidden="true" className="mr-1">
              💬
            </span>
            {screen.coach}
          </p>
        </div>

        {note ? (
          <div
            data-testid="coach-note"
            className="mt-1 rounded-xl border-2 border-[#F0D37A] bg-[#FFF4C2] px-2.5 py-1.5 text-[12.5px] font-bold leading-snug text-[#5B4400]"
          >
            <span aria-hidden="true">💡 </span>
            {note}
          </div>
        ) : null}

        <div className="mt-1 flex gap-0.5" aria-hidden="true">
          {screens.map((s, i) => (
            <span
              key={s.id}
              className={cx(
                "h-1 flex-1 rounded-full",
                i < step ? "bg-[#B4401C]" : i === step ? "bg-[#B4401C]/45" : "bg-[#DDD2C2]",
              )}
            />
          ))}
        </div>
      </div>

      {/* ── 키오스크 화면 ── */}
      <div className={cx("flex flex-col px-2 pb-1", isDone ? "shrink-0" : "min-h-0 flex-1")}>
        <div
          className={cx(
            "relative overflow-hidden rounded-[20px] border-[5px] border-[#0B0B0C] bg-black shadow-[0_14px_34px_-18px_rgba(0,0,0,.7)]",
            isDone ? "flex h-[496px] flex-col" : "flex min-h-0 flex-1 flex-col",
          )}
          data-testid="kiosk-frame"
        >
          <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[15px]">
            <View {...viewProps} />
          </div>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-40 h-6 bg-gradient-to-b from-white/12 to-transparent" aria-hidden="true" />
        </div>
        <p className="mt-1 shrink-0 pb-1 text-center text-[9px] font-semibold leading-tight tracking-wide text-[#9C8B74]">
          실제 매장 키오스크 화면을 휴대폰 크기로 줄여 놓았어요 · 연습용이라 결제되지 않아요
        </p>
      </div>

      {/* ── 연습 결과 (키오스크 화면 바깥) ── */}
      {isDone ? (
        <div className="mt-1 px-2.5 pb-4">
          <div className="rounded-2xl border-2 border-[#E2D5C0] bg-white p-3">
            <div className="flex items-center gap-2">
              <span className="text-[30px] leading-none" aria-hidden="true">
                {mode === "mission" ? badge.emoji : "👏"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[17px] font-black leading-tight text-[#241E19]" data-testid="result-title">
                  {mode === "mission" ? badge.label : "끝까지 해봤어요!"}
                </p>
                <p className="mt-0.5 text-[11.5px] font-semibold leading-snug text-[#6A5A47]">
                  {mode === "mission" ? badge.detail : "마음대로 눌러보는 연습을 마쳤어요."}
                </p>
              </div>
              <span className="shrink-0 rounded-lg bg-[#F3EDE3] px-2 py-1 text-[11.5px] font-black text-[#241E19]">
                {formatSeconds(elapsed)}
              </span>
            </div>

            {mode === "mission" ? (
              <dl className="mt-2 grid grid-cols-3 gap-1.5">
                <Stat label="걸린 시간" value={formatSeconds(elapsed)} />
                <Stat label="혼자 맞춘 비율" value={`${ratio}%`} />
                <Stat label="힌트·실수" value={`${hintsUsed} · ${wrongTaps}`} />
              </dl>
            ) : null}

            <button
              type="button"
              data-testid="share-btn"
              onClick={copyShare}
              className="mt-2 w-full rounded-xl bg-[#B4401C] px-3 py-2.5 text-[13.5px] font-extrabold text-white active:brightness-95"
            >
              가족에게 결과 알리기 (문구 복사)
            </button>
            {shareState !== "idle" ? (
              <p data-testid="share-state" className="mt-1.5 text-[11.5px] font-bold text-[#6A5A47]" role="status">
                {shareState === "copied"
                  ? "복사했어요. 카카오톡에 붙여넣어 보내 보세요."
                  : "복사가 안 됐어요. 아래 글을 길게 눌러 복사해 주세요."}
              </p>
            ) : null}
            {shareState !== "idle" ? (
              <p className="mt-1 whitespace-pre-wrap break-keep rounded-lg border border-[#E2D5C0] bg-[#FBF7F0] p-2 text-left text-[10.5px] font-semibold leading-snug text-[#6A5A47] select-all">
                {shareText}
              </p>
            ) : null}

            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                data-testid="retry-btn"
                onClick={onRestart}
                className="rounded-lg border-2 border-[#DCCDBA] bg-white py-2 text-[11.5px] font-extrabold text-[#241E19] active:bg-[#F3EDE3]"
              >
                🔁 같은 가게
              </button>
              <button
                type="button"
                data-testid="other-btn"
                onClick={onPickOther}
                className="rounded-lg border-2 border-[#DCCDBA] bg-white py-2 text-[11.5px] font-extrabold text-[#241E19] active:bg-[#F3EDE3]"
              >
                🏪 다른 가게
              </button>
              <button
                type="button"
                data-testid="home-btn"
                onClick={onHome}
                className="rounded-lg border-2 border-[#DCCDBA] bg-white py-2 text-[11.5px] font-extrabold text-[#241E19] active:bg-[#F3EDE3]"
              >
                🏠 처음으로
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmExit ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#241E19]/55 px-3 pb-3">
          <div className="w-full max-w-[410px] animate-pop rounded-2xl border-2 border-[#241E19] bg-white p-3.5">
            <p className="text-[18px] font-black text-[#241E19]">연습을 그만할까요?</p>
            <p className="mt-1 text-[13px] font-semibold text-[#6A5A47]">
              지금까지 한 것은 사라져요. 처음부터 다시 시작해요.
            </p>
            <div className="mt-2.5 grid gap-1.5">
              <button
                type="button"
                data-testid="keep-practicing"
                onClick={() => setConfirmExit(false)}
                className="rounded-xl bg-[#241E19] py-2.5 text-[14px] font-extrabold text-white"
              >
                계속 연습하기
              </button>
              <button
                type="button"
                data-testid="confirm-exit"
                onClick={onHome}
                className="rounded-xl border-2 border-[#DCCDBA] bg-white py-2.5 text-[14px] font-extrabold text-[#6A5A47]"
              >
                그만하고 처음으로
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-[#E2D5C0] bg-[#FBF7F0] px-1 py-1.5 text-center">
      <dt className="text-[9.5px] font-bold leading-tight text-[#8C7B63]">{label}</dt>
      <dd className="mt-0.5 text-[14px] font-black leading-tight text-[#241E19]">{value}</dd>
    </div>
  );
}
