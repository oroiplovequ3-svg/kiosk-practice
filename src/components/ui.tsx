"use client";

import type { ReactNode } from "react";

export type Tone = "primary" | "plain" | "cta" | "ghost" | "cancel";

const toneClass: Record<Tone, string> = {
  primary: "bg-brand text-white border-brand-700 active:bg-brand-700",
  cta: "bg-good text-white border-[#0B5A33] active:bg-[#0B5A33]",
  plain: "bg-white text-ink border-line active:bg-[#F1F4FA]",
  ghost: "bg-transparent text-ink-2 border-dashed border-ink-faint",
  cancel: "bg-white text-[#A61B1B] border-[#E8B4B4] active:bg-[#FDEDED]",
};

export function BigButton({
  label,
  sub,
  emoji,
  price,
  tone = "plain",
  hint = false,
  onClick,
  testId,
  children,
}: {
  label: string;
  sub?: string;
  emoji?: string;
  price?: string;
  tone?: Tone;
  hint?: boolean;
  onClick: () => void;
  testId?: string;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={onClick}
      className={[
        "relative flex w-full items-center gap-3 rounded-2xl border-[3px] px-4 py-4 text-left transition",
        "min-h-[78px] shadow-sm",
        toneClass[tone],
        hint ? "animate-hintPulse border-[4px] border-hint" : "",
      ].join(" ")}
    >
      {emoji ? (
        <span className="text-[32px] leading-none" aria-hidden="true">
          {emoji}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-[21px] font-extrabold leading-tight">{label}</span>
        {sub ? (
          <span
            className={[
              "mt-1 block text-[16px] leading-snug",
              tone === "primary" || tone === "cta" ? "text-white/90" : "text-ink-muted",
            ].join(" ")}
          >
            {sub}
          </span>
        ) : null}
        {children}
      </span>
      {price ? (
        <span
          className={[
            "shrink-0 text-[20px] font-extrabold",
            tone === "primary" || tone === "cta" ? "text-white" : "text-ink",
          ].join(" ")}
        >
          {price}
        </span>
      ) : null}
      {hint ? (
        <span className="absolute -top-3 right-2 rounded-full border-2 border-[#8A6500] bg-hint px-2 py-0.5 text-[13px] font-extrabold text-[#3D2C00]">
          👈 여기를 눌러요
        </span>
      ) : null}
    </button>
  );
}

export function CoachBubble({
  text,
  note,
  hint,
}: {
  text: string;
  note?: string | null;
  hint?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        "rounded-2xl border-[3px] px-3.5 py-3 transition",
        hint ? "border-hint bg-[#FFF9E3]" : "border-brand-100 bg-brand-50",
      ].join(" ")}
    >
      <p className="text-[18px] font-bold leading-[1.45] text-ink">
        <span aria-hidden="true" className="mr-1.5">
          💬
        </span>
        {text}
      </p>
      {note ? (
        <p
          data-testid="coach-note"
          className="mt-2 rounded-xl border-2 border-[#F0D37A] bg-[#FFF4C2] px-3 py-2 text-[17px] font-semibold leading-snug text-[#5B4400]"
        >
          💡 {note}
        </p>
      ) : null}
    </div>
  );
}

export function ProgressBar({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label: string;
}) {
  return (
    <div>
      <p className="mb-1 text-[14px] font-extrabold text-ink-muted">
        {current + 1}/{total} · {label}
      </p>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={[
              "h-2.5 flex-1 rounded-full",
              i < current ? "bg-brand" : i === current ? "bg-brand/50" : "bg-line",
            ].join(" ")}
          />
        ))}
      </div>
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 px-1 text-[17px] font-extrabold text-ink-2">{children}</h2>;
}
