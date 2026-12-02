"use client";

import { useRef, useState } from "react";
import type { Status } from "@/lib/attendance/types";

export type Send = (body: Record<string, unknown>, message?: string) => Promise<boolean>;

export const btnPrimary =
  "w-full rounded-xl bg-neon py-3 font-black tracking-wide text-ink shadow-[0_4px_14px_rgba(34,228,255,0.25)] transition active:scale-[0.98] disabled:opacity-40";
export const btnGhost =
  "rounded-xl border border-line bg-panel2 px-4 py-2.5 text-sm font-bold text-fg transition hover:border-neon/60 active:scale-[0.98] disabled:opacity-40";
export const inputCls =
  "w-full rounded-xl border border-line bg-ink/70 px-3 py-2.5 font-bold text-fg placeholder:text-mute/60 focus:border-neon focus:outline-none";

export const STATUS_META: Record<Status | "cancel", { label: string; short: string; color: string; on: string }> = {
  present: { label: "出席", short: "出", color: "text-volt", on: "bg-volt text-ink border-volt shadow-[0_0_12px_rgba(166,255,61,0.45)]" },
  late: { label: "遅刻", short: "遅", color: "text-amber", on: "bg-amber text-ink border-amber shadow-[0_0_12px_rgba(255,176,32,0.45)]" },
  absent: { label: "欠席", short: "欠", color: "text-hot", on: "bg-hot text-ink border-hot shadow-[0_0_12px_rgba(255,59,92,0.45)]" },
  official: { label: "公欠", short: "公", color: "text-violet", on: "bg-violet text-ink border-violet" },
  cancel: { label: "休講", short: "休", color: "text-mute", on: "bg-mute text-ink border-mute" },
};

export function Card({ children, className = "", accent = "bg-neon" }: { children: React.ReactNode; className?: string; accent?: string }) {
  return (
    <section className={`relative overflow-hidden rounded-2xl border border-line bg-panel/90 p-5 shadow-[0_12px_32px_var(--card-shadow)] backdrop-blur ${className}`}>
      <span className={`absolute left-5 top-0 h-[3px] w-12 rounded-b ${accent}`} />
      {children}
    </section>
  );
}

export function Title({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-2">
      <h2 className="text-lg font-black leading-tight">{children}</h2>
      {right}
    </div>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  unit = "コマ",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  // 入力中の文字（null = 入力していない）
  const [draft, setDraft] = useState<string | null>(null);
  // Esc で取り消したときは、直後の blur で確定しない
  const cancelled = useRef(false);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = () => {
    if (cancelled.current) {
      cancelled.current = false;
      setDraft(null);
      return;
    }
    if (draft === null) return;
    const n = parseInt(draft, 10);
    if (Number.isFinite(n)) onChange(clamp(n));
    setDraft(null);
  };

  const step = (d: number) => {
    const base = draft !== null && draft !== "" ? clamp(parseInt(draft, 10)) : value;
    const next = clamp(base + d);
    onChange(next);
    if (draft !== null) setDraft(String(next));
  };

  const btn = "grid h-9 w-9 place-items-center rounded-lg border border-line bg-panel2 text-lg font-bold text-neon transition active:scale-90 disabled:opacity-25";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-mute">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} disabled={value <= min} onClick={() => step(-1)} aria-label={`${label}を減らす`}>
          −
        </button>
        <span className="flex w-20 items-baseline justify-center">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            aria-label={`${label}（${min}〜${max}）`}
            value={draft ?? String(value)}
            onFocus={(e) => {
              setDraft(String(value));
              e.target.select();
            }}
            onChange={(e) => {
              // 全角数字も半角にして、数字だけ残す
              const v = e.target.value.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
              setDraft(v.replace(/[^0-9]/g, "").slice(0, 4));
            }}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              else if (e.key === "Escape") {
                cancelled.current = true;
                setDraft(null);
                e.currentTarget.blur();
              } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                step(e.key === "ArrowUp" ? 1 : -1);
              }
            }}
            className="w-12 rounded-md border border-transparent bg-transparent px-1 py-0.5 text-center font-tech text-lg font-bold text-fg transition hover:border-line focus:border-neon focus:bg-ink/60 focus:outline-none"
          />
          <span className="text-xs text-mute">{unit}</span>
        </span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => step(1)} aria-label={`${label}を増やす`}>
          ＋
        </button>
      </div>
    </div>
  );
}

// 色を光らせる影（ライトモードでは控えめに）
export function glowOf(color: string, pct: number): string {
  return `color-mix(in srgb, ${color} calc(${pct}% * var(--glow)), transparent)`;
}

// キャラのテーマ色を文字に使うとき（ライトモードでは暗めにして読みやすく）
export function accentText(accent: string): string {
  return `color-mix(in srgb, ${accent} var(--accent-text), black)`;
}

export function rateColor(rate: number | null, required: number): string {
  if (rate === null) return "var(--mute)";
  if (rate >= required + 5) return "var(--volt)";
  if (rate >= required) return "var(--amber)";
  return "var(--hot)";
}

// 横棒の出席率メーター（基準線つき）
export function RateBar({ rate, required }: { rate: number | null; required: number }) {
  const color = rateColor(rate, required);
  return (
    <div className="relative h-2.5 rounded-full bg-line">
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${rate ?? 0}%`, background: color, boxShadow: `0 0 10px ${glowOf(color, 65)}` }}
      />
      <span className="absolute -top-1 h-4.5 w-0.5 rounded bg-fg" style={{ left: `${required}%` }} />
    </div>
  );
}

export type RecordValues = { total: number; absent: number; late: number };

// コマ数だけで記録するフォーム（時間割がない日・以前の記録の修正用）
export function RecordEditor({
  initial,
  saving,
  onSave,
  submitLabel = "この内容で記録",
}: {
  initial: RecordValues;
  saving: boolean;
  onSave: (v: RecordValues) => void;
  submitLabel?: string;
}) {
  const [v, setV] = useState(initial);
  const set = (patch: Partial<RecordValues>) => {
    const next = { ...v, ...patch };
    next.absent = Math.min(next.absent, next.total);
    next.late = Math.min(next.late, next.total - next.absent);
    setV(next);
  };
  return (
    <div className="space-y-3">
      <Stepper label="授業のコマ数" value={v.total} min={1} max={12} onChange={(total) => set({ total })} />
      <Stepper label="欠席したコマ" value={v.absent} min={0} max={v.total} onChange={(absent) => set({ absent })} />
      <Stepper label="遅刻したコマ" value={v.late} min={0} max={v.total - v.absent} onChange={(late) => set({ late })} />
      <button type="button" disabled={saving} onClick={() => onSave(v)} className={btnPrimary}>
        {saving ? "保存中…" : submitLabel}
      </button>
    </div>
  );
}

const ICONS = {
  home: "M3 11 L12 3 L21 11 M5 9.5 V21 H19 V9.5",
  chart: "M4 20 V10 M10 20 V4 M16 20 V13 M22 20 H2",
  grid: "M3 3 H21 V21 H3 Z M3 9 H21 M3 15 H21 M9 3 V21 M15 3 V21",
  log: "M7 3 V6 M17 3 V6 M3 8 H21 M3 5 H21 V21 H3 Z M7 12 H11 M7 16 H14",
  bell: "M6 16 V11 A6 6 0 0 1 18 11 V16 L20 18 H4 Z M10 21 H14",
  star: "M12 3 L14.6 8.6 L20.5 9.2 L16 13.2 L17.3 19 L12 16 L6.7 19 L8 13.2 L3.5 9.2 L9.4 8.6 Z",
  gear: "M12 8 A4 4 0 1 0 12 16 A4 4 0 1 0 12 8 Z M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9",
};

export function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}
