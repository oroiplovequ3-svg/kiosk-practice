"use client";

import { KIOSKS, KIOSK_LOOK, type KioskId } from "@/lib/kiosk-data";
import type { Mode } from "@/lib/engine";

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

function MiniKiosk({ id }: { id: KioskId }) {
  const look = KIOSK_LOOK[id];
  return (
    <div className="flex h-[108px] w-[70px] shrink-0 flex-col overflow-hidden rounded-[6px] border-[2px] border-[#0B0B0C] bg-[#F4F1EC]">
      <div className="h-[11px] shrink-0" style={{ background: look.header }} />
      {id === "burger" ? (
        <div className="flex min-h-0 flex-1 gap-[2px] p-[2px]">
          <div className="flex w-[13px] flex-col gap-[2px]">
            {Array.from({ length: 4 }).map((_, i) => (
              <span
                key={i}
                className="h-[9px] rounded-[1px]"
                style={{ background: i === 0 ? look.accent : "#DED8CE" }}
              />
            ))}
          </div>
          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-[2px]">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="rounded-[2px] bg-[#E7E1D7]" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="flex shrink-0 gap-[2px] px-[2px] py-[2px]">
            {Array.from({ length: id === "cafe" ? 5 : 4 }).map((_, i) => (
              <span
                key={i}
                className="h-[7px] flex-1 rounded-[2px]"
                style={{ background: i === 0 ? look.accent : "#E2DCD2" }}
              />
            ))}
          </div>
          <div
            className={cx(
              "grid min-h-0 flex-1 grid-rows-3 gap-[2px] px-[2px]",
              id === "cafe" ? "grid-cols-3" : "grid-cols-2",
            )}
          >
            {Array.from({ length: id === "cafe" ? 9 : 6 }).map((_, i) => (
              <span key={i} className="rounded-[2px] bg-[#EAE4DA]" />
            ))}
          </div>
        </>
      )}
      <div className="h-[12px] shrink-0" style={{ background: look.bar }} />
    </div>
  );
}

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
    <main className="mx-auto min-h-dvh w-full max-w-[430px] px-3 pb-10 pt-4">
      <header>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full border-2 border-[#DCCDBA] bg-white px-2.5 py-1 text-[11px] font-bold text-[#6A5A47]">
            어르신 주문 연습
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={sound}
            data-testid="sound-toggle"
            className="flex items-center gap-1 rounded-full border-2 border-[#DCCDBA] bg-white px-2.5 py-1 text-[11.5px] font-extrabold text-[#241E19] active:bg-[#EDE5D8]"
          >
            <span aria-hidden="true">{sound ? "🔊" : "🔇"}</span>
            {sound ? "소리 켜짐" : "소리 꺼짐"}
          </button>
        </div>

        <h1 className="mt-2.5 text-[31px] font-black leading-none tracking-tight text-[#241E19]">
          키오스크 연습실
        </h1>
        <p className="mt-1.5 text-[14.5px] font-semibold leading-snug text-[#6A5A47]">
          가게 가기 전에, 진짜 매장 화면 그대로 미리 눌러보세요
        </p>
      </header>

      <section className="mt-3.5" aria-label="연습 방식">
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border-2 border-[#DCCDBA] bg-white p-1">
          <button
            type="button"
            onClick={() => onModeChange("mission")}
            aria-pressed={mode === "mission"}
            data-testid="mode-mission"
            className={cx(
              "rounded-lg px-2 py-2 text-[13.5px] font-extrabold transition",
              mode === "mission" ? "bg-[#241E19] text-white" : "text-[#6A5A47]",
            )}
          >
            미션 연습
          </button>
          <button
            type="button"
            onClick={() => onModeChange("free")}
            aria-pressed={mode === "free"}
            data-testid="mode-free"
            className={cx(
              "rounded-lg px-2 py-2 text-[13.5px] font-extrabold transition",
              mode === "free" ? "bg-[#241E19] text-white" : "text-[#6A5A47]",
            )}
          >
            자유 연습
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[11.5px] font-semibold leading-snug text-[#9C8B74]">
          {mode === "mission"
            ? "정해진 주문을 끝까지 해 보는 연습이에요. 틀려도 괜찮아요."
            : "미션 없이 마음대로 눌러보는 연습이에요."}
        </p>
      </section>

      <section className="mt-3.5 space-y-2" aria-label="가게 고르기">
        <h2 className="px-1 text-[12.5px] font-extrabold text-[#8C7B63]">어떤 가게에서 연습해 볼까요?</h2>
        {KIOSKS.map((kiosk, index) => (
          <button
            key={kiosk.id}
            type="button"
            onClick={() => onStart(kiosk.id)}
            data-testid={`start-${kiosk.id}`}
            className="card-shadow flex w-full items-stretch gap-2.5 rounded-2xl border-2 border-[#E2D5C0] bg-white p-2.5 text-left transition active:scale-[0.99]"
          >
            <MiniKiosk id={kiosk.id} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[10px] font-bold text-[#A8987F]">
                연습 {index + 1} · {kiosk.style}
              </span>
              <span className="text-[19px] font-black leading-tight text-[#241E19]">
                <span aria-hidden="true">{kiosk.emoji} </span>
                {kiosk.name}
              </span>
              <span className="mt-1 rounded-lg bg-[#FBF7F0] px-2 py-1 text-[11px] font-bold leading-snug text-[#6A5A47]">
                <span aria-hidden="true">{mode === "mission" ? "🎯 " : "🖐️ "}</span>
                {mode === "mission" ? kiosk.mission : `${kiosk.name} 화면을 마음대로 눌러 보기`}
              </span>
              <span className="mt-auto flex justify-end pt-1">
                <span className="rounded-full bg-[#241E19] px-2.5 py-1 text-[11px] font-extrabold text-white">
                  시작 →
                </span>
              </span>
            </span>
          </button>
        ))}
      </section>

      <section className="mt-4 rounded-2xl border-2 border-dashed border-[#DCCDBA] bg-white/70 p-3">
        <h2 className="text-[13px] font-extrabold text-[#6A5A47]">이렇게 연습해요</h2>
        <ol className="mt-1.5 space-y-1 text-[12px] font-semibold leading-snug text-[#6A5A47]">
          <li>
            <span className="mr-1 font-black text-[#B4401C]">1.</span> 가게를 고르면 화면 위에 오늘의 미션이
            나와요.
          </li>
          <li>
            <span className="mr-1 font-black text-[#B4401C]">2.</span> 진짜 매장 키오스크처럼 생긴 화면에서
            버튼을 눌러요. 소리로도 알려드려요.
          </li>
          <li>
            <span className="mr-1 font-black text-[#B4401C]">3.</span> 잠깐 멈추거나 다른 걸 누르면 노란
            테두리로 어디를 누를지 알려드려요.
          </li>
        </ol>
        <p className="mt-2 rounded-lg bg-[#FFF4C2] px-2 py-1.5 text-[11px] font-bold leading-snug text-[#5B4400]">
          연습용 화면이에요. 실제로 주문되거나 돈이 나가지 않아요.
        </p>
      </section>

      <footer className="mt-4 px-1 text-[10.5px] leading-relaxed text-[#A8987F]">
        키오스크 연습실 · 실제 가게 이름과 로고는 쓰지 않았어요.
      </footer>
    </main>
  );
}
