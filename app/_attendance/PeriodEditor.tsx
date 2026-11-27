"use client";

import { useState } from "react";
import type { PeriodRecord, Status } from "@/lib/attendance/types";
import { STATUS_META, btnGhost, btnPrimary } from "./parts";

type Choice = Status | "cancel";
const CHOICES: Choice[] = ["present", "late", "absent", "cancel"];

// 時間割のコマごとに 出席/遅刻/欠席/休講 を選んで記録する
export default function PeriodEditor({
  slots,
  initial,
  saving,
  onSave,
  submitLabel = "この内容で記録",
}: {
  slots: { period: number; subject: string }[];
  initial?: PeriodRecord[];
  saving: boolean;
  onSave: (periods: PeriodRecord[]) => void;
  submitLabel?: string;
}) {
  const [choice, setChoice] = useState<Record<number, Choice>>(() => {
    const m: Record<number, Choice> = {};
    for (const s of slots) {
      const found = initial?.find((p) => p.period === s.period);
      m[s.period] = initial ? (found?.status ?? "cancel") : "present";
    }
    return m;
  });

  const build = (c: Record<number, Choice>): PeriodRecord[] =>
    slots.filter((s) => c[s.period] !== "cancel").map((s) => ({ period: s.period, subject: s.subject, status: c[s.period] as Status }));

  const allPresent = () => {
    const c = Object.fromEntries(slots.map((s) => [s.period, "present" as Choice]));
    setChoice(c);
    onSave(build(c));
  };

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {slots.map((s) => (
          <li key={s.period} className="rounded-xl border border-line bg-ink/50 p-2.5">
            <div className="mb-2 flex items-baseline gap-2">
              <span className="font-tech text-xs font-bold text-neon">{s.period}限</span>
              <span className="truncate text-sm font-bold">{s.subject}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {CHOICES.map((c) => {
                const on = choice[s.period] === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setChoice({ ...choice, [s.period]: c })}
                    className={`rounded-lg border py-1.5 text-xs font-black transition active:scale-95 ${on ? STATUS_META[c].on : "border-line bg-panel2 text-mute"}`}
                  >
                    {STATUS_META[c].label}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={saving} onClick={allPresent} className={`${btnGhost} border-volt/50 text-volt`}>
          全部出席で記録
        </button>
        <button type="button" disabled={saving} onClick={() => onSave(build(choice))} className={`${btnPrimary} py-2.5 text-sm`}>
          {saving ? "SAVING…" : submitLabel}
        </button>
      </div>
    </div>
  );
}
