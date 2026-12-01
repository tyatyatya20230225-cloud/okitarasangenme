"use client";

import { PRESETS, type Preset } from "@/lib/attendance/presets";

// 学科を選ぶと、その時間割をまとめて入れる
export default function PresetPicker({ selected, onPick }: { selected?: string | null; onPick: (p: Preset) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-bold">学科から選ぶ</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {PRESETS.map((p) => {
          const on = selected === p.id;
          const slots = p.timetable.flat().filter(Boolean).length;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => onPick(p)}
              className={`flex items-center gap-3 rounded-xl border px-3 py-3 text-left transition active:scale-[0.98] ${on ? "border-neon bg-neon/10" : "border-line bg-ink/60 hover:border-neon/50"}`}
            >
              <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-[11px] font-black ${on ? "border-neon bg-neon text-ink" : "border-line"}`}>{on ? "✓" : ""}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{p.label}</span>
                <span className="block text-[11px] text-mute">
                  {p.term}・月〜金 {p.periods}限・週{slots}コマ
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
