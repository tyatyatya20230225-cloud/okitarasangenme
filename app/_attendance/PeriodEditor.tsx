"use client";

import { useState } from "react";
import type { PeriodRecord, Status } from "@/lib/attendance/types";
import { STATUS_META, btnGhost, btnPrimary } from "./parts";

type Choice = Status | "cancel";
const CHOICES: Choice[] = ["present", "late", "absent", "official", "cancel"];

// 時間割のコマごとに 出席/遅刻/欠席/公欠/休講 を選んで記録する（「記録」タブ用）
export default function PeriodEditor({
  slots,
  initial,
  initialCancelled,
  saving,
  onSave,
  submitLabel = "この内容で記録",
}: {
  slots: { period: number; subject: string }[];
  initial?: PeriodRecord[];
  initialCancelled?: number[];
  saving: boolean;
  onSave: (periods: PeriodRecord[], cancelled: number[]) => void;
  submitLabel?: string;
}) {
  const [choice, setChoice] = useState<Record<number, Choice>>(() => {
    const m: Record<number, Choice> = {};
    for (const s of slots) {
      const found = initial?.find((p) => p.period === s.period);
      if (found) m[s.period] = found.status;
      else if (initialCancelled?.includes(s.period) || initial) m[s.period] = "cancel";
      else m[s.period] = "present";
    }
    return m;
  });

  const save = (c: Record<number, Choice>) =>
    onSave(
      slots.filter((s) => c[s.period] !== "cancel").map((s) => ({ period: s.period, subject: s.subject, status: c[s.period] as Status })),
      slots.filter((s) => c[s.period] === "cancel").map((s) => s.period),
    );

  const allPresent = () => {
    // 休講にしたコマはそのまま、それ以外を出席にする
    const c = Object.fromEntries(slots.map((s) => [s.period, choice[s.period] === "cancel" ? "cancel" : "present"])) as Record<number, Choice>;
    setChoice(c);
    save(c);
  };

  return (
    <div className="space-y-3">
      <ul className="space-y-2">
        {slots.map((s) => (
          <li key={s.period} className={`rounded-xl border border-line bg-ink/50 p-2.5 ${choice[s.period] === "cancel" ? "opacity-60" : ""}`}>
            <div className="mb-2 flex items-baseline gap-2">
              <span className="font-tech text-xs font-bold text-neon">{s.period}限</span>
              <span className="truncate text-sm font-bold">{s.subject}</span>
            </div>
            <div className="grid grid-cols-5 gap-1">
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
        <button type="button" disabled={saving} onClick={() => save(choice)} className={`${btnPrimary} py-2.5 text-sm`}>
          {saving ? "保存中…" : submitLabel}
        </button>
      </div>
    </div>
  );
}
