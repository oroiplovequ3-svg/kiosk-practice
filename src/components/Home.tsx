"use client";

import { KIOSKS, type KioskId } from "@/lib/kiosk-data";
import type { Mode } from "@/lib/engine";

const accentClass: Record<string, string> = {
  brand: "bg-brand-50 border-brand-100",
  warm: "bg-warm-100 border-[#F6C9A8]",
  good: "bg-[#E7F5EC] border-[#B8DFC6]",
};

export default function Home({
  sound,
  onToggleSound,
  mode,
  onModeChange,
  onStart,
}: {
  sound: boolean;
  onToggleSound: () => void;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onStart: (id: KioskId) => void;
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[460px] px-4 pb-10 pt-5">
      <header>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border-2 border-[#E7D9C4] bg-white px-3 py-1 text-[14px] font-bold text-ink-2">
            어르신 주문 연습
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={sound}
            data-testid="sound-toggle"
            className="flex items-center gap-1.5 rounded-full border-[3px] border-line bg-white px-3 py-1.5 text-[15px] font-extrabold text-ink active:bg-[#F1F4FA]"
          >
            <span aria-hidden="true">{sound ? "🔊" : "🔇"}</span>
            {sound ? "소리 켜짐" : "소리 꺼짐"}
          </button>
        </div>

        <h1 className="mt-3 text-[36px] font-black leading-none tracking-tight text-ink">
          키오스크 연습실
        </h1>
        <p className="mt-2 text-[18px] font-semibold leading-snug text-ink-2">
          가게 가기 전에 미리 눌러보는 쉬운 주문 연습
        </p>
      </header>

      <section className="mt-5" aria-label="연습 방식">
        <div className="grid grid-cols-2 gap-2 rounded-2xl border-[3px] border-line bg-white p-1.5">
          <button
            type="button"
            onClick={() => onModeChange("mission")}
            aria-pressed={mode === "mission"}
            data-testid="mode-mission"
            className={[
              "rounded-xl px-2 py-2.5 text-[17px] font-extrabold transition",
              mode === "mission" ? "bg-brand text-white" : "text-ink-2",
            ].join(" ")}
          >
            미션 연습
          </button>
          <button
            type="button"
            onClick={() => onModeChange("free")}
            aria-pressed={mode === "free"}
            data-testid="mode-free"
            className={[
              "rounded-xl px-2 py-2.5 text-[17px] font-extrabold transition",
              mode === "free" ? "bg-brand text-white" : "text-ink-2",
            ].join(" ")}
          >
            자유 연습
          </button>
        </div>
        <p className="mt-2 px-1 text-[15px] font-semibold leading-snug text-ink-muted">
          {mode === "mission"
            ? "정해진 주문을 끝까지 해 보는 연습이에요. 틀려도 괜찮아요."
            : "미션 없이 마음대로 눌러보는 연습이에요."}
        </p>
      </section>

      <section className="mt-5 space-y-3" aria-label="가게 고르기">
        <h2 className="px-1 text-[17px] font-extrabold text-ink-2">어떤 가게에서 연습해 볼까요?</h2>
        {KIOSKS.map((kiosk, index) => (
          <button
            key={kiosk.id}
            type="button"
            onClick={() => onStart(kiosk.id)}
            data-testid={`start-${kiosk.id}`}
            className={[
              "card-shadow w-full rounded-3xl border-[3px] p-4 text-left transition active:scale-[0.99]",
              accentClass[kiosk.accent],
            ].join(" ")}
          >
            <div className="flex items-center gap-3">
              <span className="text-[40px] leading-none" aria-hidden="true">
                {kiosk.emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold text-ink-muted">
                  연습 {index + 1} · {kiosk.style}
                </span>
                <span className="block text-[24px] font-black leading-tight text-ink">{kiosk.name}</span>
              </span>
              <span className="shrink-0 rounded-full bg-ink px-3 py-1.5 text-[14px] font-extrabold text-white">
                시작 →
              </span>
            </div>
            <p className="mt-3 rounded-xl border-2 border-white/70 bg-white/80 px-3 py-2 text-[16px] font-bold leading-snug text-ink-2">
              {mode === "mission" ? (
                <>
                  <span className="mr-1" aria-hidden="true">
                    🎯
                  </span>
                  {kiosk.mission}
                </>
              ) : (
                <>
                  <span className="mr-1" aria-hidden="true">
                    🖐️
                  </span>
                  {kiosk.name} 화면을 마음대로 눌러 보기
                </>
              )}
            </p>
          </button>
        ))}
      </section>

      <section className="mt-6 rounded-3xl border-[3px] border-dashed border-[#DCCDBA] bg-white/60 p-4">
        <h2 className="text-[17px] font-extrabold text-ink-2">이렇게 연습해요</h2>
        <ol className="mt-2 space-y-2 text-[16px] font-semibold leading-snug text-ink-2">
          <li>
            <span className="mr-1 font-black text-brand">1.</span> 가게를 고르면 오늘의 미션이 나와요.
          </li>
          <li>
            <span className="mr-1 font-black text-brand">2.</span> 화면 위 안내를 읽고 버튼을 눌러요. 소리로도
            들려드려요.
          </li>
          <li>
            <span className="mr-1 font-black text-brand">3.</span> 잠깐 멈추면 노란 테두리로 어디를 누를지
            알려드려요.
          </li>
        </ol>
        <p className="mt-3 rounded-xl bg-[#FFF4C2] px-3 py-2 text-[15px] font-bold leading-snug text-[#5B4400]">
          이 앱은 연습용이에요. 실제로 주문되거나 돈이 나가지 않아요.
        </p>
      </section>

      <footer className="mt-6 px-1 text-[13px] leading-relaxed text-ink-faint">
        키오스크 연습실 · 어르신을 위한 주문 연습 · 실제 가게 이름과 로고는 쓰지 않았어요.
      </footer>
    </main>
  );
}
