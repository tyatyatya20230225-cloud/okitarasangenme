"use client";

import { useState } from "react";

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
  const btn =
    "grid h-9 w-9 place-items-center rounded-full bg-violet-100 text-lg font-bold text-violet-700 transition active:scale-90 disabled:opacity-30";
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-[#5d5370]">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`${label}を減らす`}>
          −
        </button>
        <span className="w-14 text-center text-lg font-bold tabular-nums">
          {value}
          <span className="ml-0.5 text-xs font-normal text-[#7a7090]">{unit}</span>
        </span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`${label}を増やす`}>
          ＋
        </button>
      </div>
    </div>
  );
}

export type RecordValues = { total: number; absent: number; late: number };

// 詳しく入力するフォーム（ホームと記録タブで共通）
export function RecordEditor({
  initial,
  saving,
  onSave,
  submitLabel = "この内容で記録する",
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
      <button
        type="button"
        disabled={saving}
        onClick={() => onSave(v)}
        className="mt-1 w-full rounded-2xl bg-violet-600 py-3 font-bold text-white shadow-[0_4px_0_#4c1d95] transition active:translate-y-1 active:shadow-none disabled:opacity-50"
      >
        {saving ? "保存中…" : submitLabel}
      </button>
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl bg-white/90 p-5 shadow-[0_6px_24px_rgba(91,63,160,0.12)] ${className}`}>{children}</section>;
}
