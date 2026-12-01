"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getKiosk,
  won,
  type Choice,
  type KioskId,
  type MenuItem,
  type Screen,
} from "@/lib/kiosk-data";
import {
  badgeFor,
  buildShareText,
  cartLines,
  formatSeconds,
  independentRatio,
  linesTotal,
  requirementMet,
  type Mode,
} from "@/lib/engine";
import { speak, stopSpeaking } from "@/lib/speech";
import { BigButton, CoachBubble, ProgressBar } from "./ui";

const IDLE_HINT_MS = 4000;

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

  const [step, setStep] = useState(0);
  const [hintOn, setHintOn] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [tab, setTab] = useState<string>(
    screens[0].kind === "menu" ? screens[0].categories?.[0]?.id ?? "" : "",
  );
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAt = useRef<number>(Date.now());

  const screen: Screen = screens[Math.min(step, screens.length - 1)];
  const isDone = screen.kind === "done";
  const isLast = step >= screens.length - 1;

  /* ── 음성 안내: 화면이 바뀔 때마다 지금 안내를 읽어 준다 ── */
  useEffect(() => {
    setHintOn(false);
    setNote(null);
    setShareState("idle");
    if (screen.kind === "menu") setTab(screen.categories?.[0]?.id ?? "");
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

  const markInteraction = useCallback(() => setTick((t) => t + 1), []);

  const applyHint = useCallback(
    (manual: boolean) => {
      if (mode !== "mission" || isDone) return;
      setHintOn(true);
      setNote(screen.hint);
      if (manual) setHintsUsed((n) => n + 1);
      speak(screen.hint, sound);
      if (screen.kind === "menu" && screen.requireQty) {
        const missing = Object.entries(screen.requireQty).find(
          ([id, qty]) => (cart[id] ?? 0) < qty,
        );
        const target = missing ? screen.items.find((item) => item.id === missing[0]) : undefined;
        if (target) setTab(target.category);
      }
    },
    [mode, isDone, screen, sound, cart],
  );

  /* ── 4초 동안 아무것도 누르지 않으면 스스로 힌트를 보여 준다 ── */
  useEffect(() => {
    if (mode !== "mission" || isDone) return;
    const timer = window.setTimeout(() => applyHint(false), IDLE_HINT_MS);
    return () => window.clearTimeout(timer);
  }, [step, tick, mode, isDone, applyHint]);

  useEffect(() => () => stopSpeaking(), []);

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

  const handleMenuItem = (item: MenuItem) => {
    markInteraction();
    if (mode === "free" || item.isTarget) {
      advance();
      return;
    }
    gentleWrong(item.wrong ?? "오늘 미션과 다른 메뉴예요. 노란 테두리가 있는 곳을 눌러 보세요.");
  };

  const changeQty = (item: MenuItem, delta: number) => {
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
    if (delta > 0 && mode === "mission" && !item.isTarget && item.wrong) {
      setNote(item.wrong);
    }
  };

  const elapsed = Math.max(0, Math.round(((finishedAt ?? now) - startedAt.current) / 1000));
  const badge = badgeFor(hintsUsed, wrongTaps);
  const ratio = independentRatio(screens.length - 1, hintsUsed, wrongTaps);
  const dynamicLines = useMemo(() => {
    const menu = screens.find((s): s is Extract<Screen, { kind: "menu" }> => s.kind === "menu");
    return menu ? cartLines(cart, menu.items) : [];
  }, [screens, cart]);
  const dynamicTotal = linesTotal(dynamicLines);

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

  /* ── 화면 그리기 ── */

  const renderChoice = (s: Extract<Screen, { kind: "choice" }>) => (
    <div className="animate-rise">
      <h2 className="mb-3 px-1 text-[24px] font-black leading-tight text-ink">{s.question}</h2>
      <div className={s.layout === "pair" ? "grid grid-cols-2 gap-3" : "space-y-3"}>
        {s.choices.map((choice) => (
          <BigButton
            key={choice.id}
            label={choice.label}
            sub={choice.sub}
            emoji={choice.emoji}
            price={choice.price ? `+${won(choice.price)}` : undefined}
            tone={choice.tone ?? "plain"}
            hint={hintOn && !!choice.isTarget}
            testId={`choice-${choice.id}`}
            onClick={() => handleChoice(choice)}
          />
        ))}
      </div>
    </div>
  );

  const renderMenu = (s: Extract<Screen, { kind: "menu" }>) => {
    const activeTab = s.categories?.some((c) => c.id === tab) ? tab : s.categories?.[0]?.id;
    const shown = s.items.filter((item) => !activeTab || item.category === activeTab);
    const met = mode === "free" ? dynamicLines.length > 0 || Object.keys(cart).length > 0 : requirementMet(cart, s.requireQty);
    return (
      <div className="animate-rise">
        {s.categories?.length ? (
          <div className="mb-3 flex gap-2 rounded-2xl border-[3px] border-line bg-white p-1.5">
            {s.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                data-testid={`tab-${cat.id}`}
                onClick={() => {
                  setTab(cat.id);
                  markInteraction();
                }}
                aria-pressed={cat.id === activeTab}
                className={[
                  "flex-1 rounded-xl px-2 py-2.5 text-[18px] font-extrabold transition",
                  cat.id === activeTab ? "bg-ink text-white" : "text-ink-2",
                ].join(" ")}
              >
                {cat.label}
              </button>
            ))}
          </div>
        ) : null}

        <div className="space-y-2.5">
          {shown.map((item) => {
            const qty = cart[item.id] ?? 0;
            const itemHint = hintOn && !!item.isTarget && (mode === "free" || s.requireQty?.[item.id] === undefined || qty < (s.requireQty?.[item.id] ?? 0));
            if (s.interaction === "cart") {
              return (
                <div
                  key={item.id}
                  data-testid={`menu-item-${item.id}`}
                  className={[
                    "flex items-center gap-3 rounded-2xl border-[3px] bg-white px-3 py-3",
                    itemHint ? "animate-hintPulse border-[4px] border-hint" : "border-line",
                  ].join(" ")}
                >
                  <span className="text-[30px] leading-none" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[20px] font-extrabold leading-tight text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[15px] font-semibold text-ink-muted">{item.desc}</p>
                    <p className="mt-0.5 text-[17px] font-extrabold text-ink-2">{won(item.price)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      data-testid={`qty-minus-${item.id}`}
                      onClick={() => changeQty(item, -1)}
                      disabled={qty === 0}
                      aria-label={`${item.name} 하나 빼기`}
                      className="h-11 w-11 rounded-xl border-[3px] border-line bg-white text-[24px] font-black leading-none text-ink disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-[22px] font-black text-ink" aria-live="polite">
                      {qty}
                    </span>
                    <button
                      type="button"
                      data-testid={`qty-plus-${item.id}`}
                      onClick={() => changeQty(item, 1)}
                      aria-label={`${item.name} 하나 더`}
                      className="h-11 w-11 rounded-xl border-[3px] border-brand bg-brand text-[24px] font-black leading-none text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            }
            return (
              <BigButton
                key={item.id}
                label={item.name}
                sub={item.desc}
                emoji={item.emoji}
                price={won(item.price)}
                tone="plain"
                hint={itemHint}
                testId={`menu-item-${item.id}`}
                onClick={() => handleMenuItem(item)}
              />
            );
          })}
        </div>

        {s.interaction === "cart" ? (
          <div className="sticky bottom-0 mt-4 -mx-4 border-t-[3px] border-line bg-paper/95 px-4 pb-3 pt-3 backdrop-blur">
            <div className="mb-2 flex items-baseline justify-between px-1">
              <span className="text-[16px] font-bold text-ink-2">담은 것 {Object.values(cart).reduce((a, b) => a + b, 0)}개</span>
              <span className="text-[20px] font-black text-ink">{won(dynamicTotal)}</span>
            </div>
            <BigButton
              label={s.cta ?? "장바구니 보기"}
              sub={met ? "누르면 장바구니를 확인해요" : "미션에 맞게 메뉴를 먼저 담아요"}
              tone="cta"
              hint={hintOn && met}
              testId="menu-cta"
              onClick={() => {
                markInteraction();
                if (met) advance();
                else gentleWrong("아직 담지 않은 메뉴가 있어요. 김치찌개와 공기밥을 담아 보세요.", false);
              }}
            />
          </div>
        ) : null}
      </div>
    );
  };

  const renderCart = (s: Extract<Screen, { kind: "cart" }>) => {
    const lines = s.dynamic ? dynamicLines : s.lines ?? [];
    const total = s.dynamic ? dynamicTotal : s.total ?? linesTotal(lines);
    return (
      <div className="animate-rise">
        <div className="rounded-3xl border-[3px] border-line bg-white p-4">
          <h2 className="text-[20px] font-black text-ink">장바구니</h2>
          <ul className="mt-3 divide-y-2 divide-[#EEF1F6]">
            {lines.length === 0 ? (
              <li className="py-3 text-[17px] font-semibold text-ink-muted">담은 메뉴가 없어요.</li>
            ) : null}
            {lines.map((line) => (
              <li key={line.name} className="flex items-baseline justify-between gap-2 py-2.5">
                <span className="min-w-0 flex-1 text-[19px] font-extrabold leading-snug text-ink">
                  {line.name}
                  <span className="ml-1 text-[16px] font-bold text-ink-muted">× {line.qty}</span>
                </span>
                <span className="shrink-0 text-[18px] font-extrabold text-ink-2">
                  {won(line.price * line.qty)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-baseline justify-between border-t-[3px] border-ink pt-3">
            <span className="text-[18px] font-extrabold text-ink">모두 합쳐</span>
            <span className="text-[26px] font-black text-ink" data-testid="cart-total">
              {won(total)}
            </span>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {s.choices.map((choice) => (
            <BigButton
              key={choice.id}
              label={choice.label}
              sub={choice.sub}
              tone={choice.tone ?? "plain"}
              hint={hintOn && !!choice.isTarget}
              testId={`choice-${choice.id}`}
              onClick={() => handleChoice(choice)}
            />
          ))}
        </div>
      </div>
    );
  };

  const renderCard = (s: Extract<Screen, { kind: "card" }>) => {
    const amount = s.dynamic ? dynamicTotal : s.amount ?? 0;
    return (
      <div className="animate-rise">
        <div className="rounded-3xl border-[3px] border-line bg-white p-5 text-center">
          <p className="text-[17px] font-bold text-ink-muted">결제할 금액</p>
          <p className="mt-1 text-[34px] font-black leading-none text-ink">{won(amount)}</p>
          <CardTerminal />
          <p className="mt-3 text-[18px] font-extrabold leading-snug text-ink">
            카드를 아래쪽 투입구에 넣어 주세요.
          </p>
          <p className="mt-1 text-[15px] font-semibold leading-snug text-ink-muted">
            카드 방향은 상관없어요. 넣고 잠시 기다리면 결제가 돼요.
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <BigButton
            label="카드 넣었어요"
            sub="카드를 넣은 뒤 눌러 주세요"
            tone="cta"
            hint={hintOn}
            testId="card-insert"
            onClick={() => {
              markInteraction();
              advance();
            }}
          />
          <BigButton
            label="카드가 없어요"
            sub="직원에게 말하면 도와드려요"
            tone="ghost"
            testId="card-help"
            onClick={() =>
              gentleWrong("카드가 없으면 직원에게 말하면 돼요. 오늘은 카드를 넣는 연습을 해 봐요.", false)
            }
          />
        </div>
      </div>
    );
  };

  const renderDone = (s: Extract<Screen, { kind: "done" }>) => {
    const lines = s.dynamic ? dynamicLines : s.lines ?? [];
    const total = s.dynamic ? dynamicTotal : s.total ?? linesTotal(lines);
    return (
      <div className="animate-rise" data-testid="done-screen">
        <div className="rounded-3xl border-[3px] border-[#BFE3CD] bg-[#F1FBF4] p-5 text-center">
          <p className="text-[54px] leading-none" aria-hidden="true">
            {mode === "mission" ? badge.emoji : "👏"}
          </p>
          <h2 className="mt-2 text-[26px] font-black leading-tight text-ink" data-testid="result-title">
            {mode === "mission" ? badge.label : "끝까지 해봤어요!"}
          </h2>
          <p className="mt-1 text-[17px] font-semibold leading-snug text-ink-2">
            {mode === "mission" ? badge.detail : "마음대로 눌러보는 연습을 마쳤어요."}
          </p>

          {mode === "mission" ? (
            <dl className="mt-4 grid grid-cols-3 gap-2">
              <Stat label="걸린 시간" value={formatSeconds(elapsed)} />
              <Stat label="혼자서 맞춘 비율" value={`${ratio}%`} />
              <Stat label="힌트·실수" value={`${hintsUsed}·${wrongTaps}`} />
            </dl>
          ) : (
            <p className="mt-4 text-[18px] font-extrabold text-ink">걸린 시간 {formatSeconds(elapsed)}</p>
          )}

          <button
            type="button"
            data-testid="share-btn"
            onClick={copyShare}
            className="mt-4 w-full rounded-2xl border-[3px] border-brand-700 bg-brand px-4 py-3.5 text-[19px] font-extrabold text-white active:bg-brand-700"
          >
            가족에게 결과 알리기 (문구 복사)
          </button>
          {shareState !== "idle" ? (
            <p
              data-testid="share-state"
              className="mt-2 text-[15px] font-bold text-ink-2"
              role="status"
            >
              {shareState === "copied"
                ? "복사했어요. 카카오톡에 붙여넣어 보내 보세요."
                : "복사가 안 됐어요. 아래 글을 길게 눌러 복사해 주세요."}
            </p>
          ) : null}
          {shareState !== "idle" ? (
            <p className="mt-2 whitespace-pre-wrap break-keep rounded-xl border-2 border-line bg-white p-3 text-left text-[14px] font-semibold leading-snug text-ink-2 select-all">
              {shareText}
            </p>
          ) : null}
        </div>

        <div className="mt-4 rounded-3xl border-[3px] border-line bg-white p-4">
          <div className="flex items-center justify-between border-b-2 border-dashed border-line pb-2">
            <span className="text-[15px] font-extrabold text-ink-muted">영수증</span>
            <span className="text-[15px] font-bold text-ink-muted">결제 완료</span>
          </div>
          <ul className="mt-2">
            {lines.map((line) => (
              <li key={line.name} className="flex justify-between py-1.5 text-[17px] font-semibold text-ink-2">
                <span>
                  {line.name} × {line.qty}
                </span>
                <span>{won(line.price * line.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between border-t-2 border-line pt-2 text-[18px] font-black text-ink">
            <span>합계</span>
            <span>{won(total)}</span>
          </div>

          <div className="mt-4 rounded-2xl border-[3px] border-dashed border-ink bg-[#FFF9E3] p-4 text-center">
            <p className="text-[15px] font-extrabold text-ink-2">대기 번호</p>
            <p className="text-[56px] font-black leading-none text-ink" data-testid="ticket-number">
              {s.ticketNumber}
            </p>
            <p className="mt-1 text-[15px] font-bold text-ink-muted">{s.tableNote}</p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <BigButton label="같은 가게 다시 연습" emoji="🔁" tone="plain" testId="retry-btn" onClick={onRestart} />
          <BigButton label="다른 가게 골라서 연습" emoji="🏪" tone="plain" testId="other-btn" onClick={onPickOther} />
          <BigButton label="처음 화면으로" emoji="🏠" tone="ghost" testId="home-btn" onClick={onHome} />
        </div>
      </div>
    );
  };

  const renderScreen = () => {
    if (screen.kind === "choice" && screen.popup) {
      return (
        <div className="relative animate-rise">
          <p className="mb-2 px-1 text-[14px] font-bold leading-snug text-ink-muted">
            ⬆ 가게 기계에서 물어보는 창이 떴어요. 창 아래 버튼으로 답해요.
          </p>
          <div className="rounded-3xl border-[4px] border-ink bg-white p-4 shadow-sheet">
            <div className="rounded-xl bg-warm-100 px-3 py-2">
              <p className="text-[17px] font-extrabold text-[#8A3D0B]">{screen.popup.title}</p>
              <p className="mt-0.5 text-[15px] font-semibold leading-snug text-[#8A3D0B]">{screen.popup.body}</p>
            </div>
            <p className="mt-3 text-[21px] font-black leading-tight text-ink">{screen.question}</p>
            <div className="mt-3 space-y-2.5">
              {screen.choices.map((choice) => (
                <BigButton
                  key={choice.id}
                  label={choice.label}
                  sub={choice.sub}
                  price={choice.price ? `+${won(choice.price)}` : undefined}
                  tone={choice.tone ?? "plain"}
                  hint={hintOn && !!choice.isTarget}
                  testId={`choice-${choice.id}`}
                  onClick={() => handleChoice(choice)}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }
    switch (screen.kind) {
      case "choice":
        return renderChoice(screen);
      case "menu":
        return renderMenu(screen);
      case "cart":
        return renderCart(screen);
      case "card":
        return renderCard(screen);
      case "done":
        return renderDone(screen);
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[460px] pb-8">
      <header className="sticky top-0 z-30 border-b-[3px] border-line bg-paper/95 backdrop-blur">
        <div className="px-4 pb-2 pt-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (isDone ? onHome() : setConfirmExit(true))}
              data-testid="exit-btn"
              className="flex items-center gap-1 rounded-xl border-[3px] border-line bg-white px-2.5 py-1.5 text-[15px] font-extrabold text-ink-2 active:bg-[#F1F4FA]"
            >
              <span aria-hidden="true">←</span> 나가기
            </button>
            <span className="min-w-0 flex-1 truncate text-[16px] font-extrabold text-ink">
              <span aria-hidden="true">{kiosk.emoji} </span>
              {kiosk.name}
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={sound}
              data-testid="sound-toggle"
              aria-label={sound ? "소리 끄기" : "소리 켜기"}
              className="flex items-center gap-1 rounded-xl border-[3px] border-line bg-white px-2.5 py-1.5 text-[15px] font-extrabold text-ink-2 active:bg-[#F1F4FA]"
            >
              <span aria-hidden="true">{sound ? "🔊" : "🔇"}</span>
              {sound ? "켜짐" : "꺼짐"}
            </button>
          </div>

          <div className="mt-2 flex items-center gap-2 rounded-xl border-2 border-[#E7D9C4] bg-white px-2.5 py-1.5">
            <span className="shrink-0 rounded-md bg-ink px-1.5 py-0.5 text-[12px] font-extrabold text-white">
              {mode === "mission" ? "미션" : "자유"}
            </span>
            <p className="min-w-0 text-[15px] font-extrabold leading-snug text-ink-2">
              {mode === "mission" ? kiosk.mission : "마음대로 눌러보세요"}
            </p>
          </div>

          {!isDone ? (
            <div className="mt-2 flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <ProgressBar current={step} total={screens.length} label={screen.stepLabel} />
              </div>
              {mode === "mission" ? (
                <button
                  type="button"
                  data-testid="hint-btn"
                  onClick={() => {
                    markInteraction();
                    applyHint(true);
                  }}
                  className="shrink-0 rounded-xl border-[3px] border-[#E0A800] bg-[#FFF3BF] px-3 py-1.5 text-[15px] font-extrabold text-[#5B4400] active:bg-[#FFE9A0]"
                >
                  💡 힌트
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="mt-2">
            <CoachBubble text={screen.coach} note={note} hint={hintOn} />
          </div>
        </div>
      </header>

      <main className="px-4 pt-4">{renderScreen()}</main>

      {confirmExit ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/45 px-4 pb-4">
          <div className="w-full max-w-[440px] rounded-3xl border-[4px] border-ink bg-white p-4 animate-pop">
            <p className="text-[21px] font-black text-ink">연습을 그만할까요?</p>
            <p className="mt-1 text-[16px] font-semibold text-ink-2">
              지금까지 한 것은 사라져요. 처음부터 다시 시작해요.
            </p>
            <div className="mt-3 space-y-2.5">
              <BigButton label="계속 연습하기" tone="cta" testId="keep-practicing" onClick={() => setConfirmExit(false)} />
              <BigButton label="그만하고 처음으로" tone="ghost" testId="confirm-exit" onClick={onHome} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border-2 border-[#BFE3CD] bg-white px-1.5 py-2">
      <dt className="text-[12px] font-bold leading-tight text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-[17px] font-black leading-tight text-ink">{value}</dd>
    </div>
  );
}

function CardTerminal() {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label="카드 투입구 그림" className="mx-auto mt-3 w-[220px]">
      <rect x="36" y="26" width="168" height="98" rx="14" fill="#E9EEF8" stroke="#111C33" strokeWidth="4" />
      <rect x="58" y="44" width="124" height="34" rx="6" fill="#FFFFFF" stroke="#111C33" strokeWidth="3" />
      <text x="120" y="67" textAnchor="middle" fontSize="15" fontWeight="700" fill="#33415C">
        결제 중
      </text>
      <rect x="70" y="94" width="92" height="8" rx="4" fill="#111C33" />
      <rect x="96" y="4" width="60" height="52" rx="6" fill="#1B4CE0" stroke="#0E2A82" strokeWidth="3" transform="rotate(-12 126 30)" />
      <rect x="104" y="14" width="22" height="14" rx="3" fill="#FFC400" transform="rotate(-12 115 21)" />
      <path d="M128 58 L128 88" stroke="#E4570E" strokeWidth="4" strokeLinecap="round" strokeDasharray="6 6" />
      <path d="M120 82 L128 92 L136 82" stroke="#E4570E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <text x="120" y="142" textAnchor="middle" fontSize="13" fontWeight="700" fill="#5A6880">
        ↓ 카드 투입구
      </text>
    </svg>
  );
}
