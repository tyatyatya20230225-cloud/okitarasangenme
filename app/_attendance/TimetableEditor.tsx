"use client";

import { useState } from "react";
import { SCHOOL_DAYS, WEEKDAYS, type Timetable } from "@/lib/attendance/types";
import { Stepper, inputCls } from "./parts";

export type TimetableValue = { timetable: Timetable; periods: number };

// 曜日を選んで各時限の科目名を入力する。下に1週間の一覧を表示
export default function TimetableEditor({ value, onChange }: { value: TimetableValue; onChange: (v: TimetableValue) => void }) {
  const [day, setDay] = useState<number>(1);
  const { timetable, periods } = value;

  const known = [...new Set(timetable.flat().map((s) => s.trim()).filter(Boolean))];

  const setCell = (d: number, i: number, subject: string) => {
    const next = timetable.map((row) => [...row]);
    next[d][i] = subject;
    onChange({ timetable: next, periods });
  };

  const setPeriods = (n: number) => {
    const next = timetable.map((row) => Array.from({ length: n }, (_, i) => row[i] ?? ""));
    onChange({ timetable: next, periods: n });
  };

  const copyFrom = (from: number) => {
    const next = timetable.map((row) => [...row]);
    next[day] = [...timetable[from]];
    onChange({ timetable: next, periods });
  };

  return (
    <div className="space-y-4 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
      <div className="space-y-4">
      <Stepper label="1日の最大時限" unit="限" value={periods} min={1} max={10} onChange={setPeriods} />

      <div className="grid grid-cols-6 gap-1 rounded-xl border border-line bg-ink/60 p-1">
        {SCHOOL_DAYS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDay(d)}
            className={`rounded-lg py-2 text-sm font-black transition ${day === d ? "bg-neon text-ink shadow-[0_2px_8px_rgba(34,228,255,0.25)]" : "text-mute"}`}
          >
            {WEEKDAYS[d]}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {Array.from({ length: periods }, (_, i) => (
          <label key={i} className="flex items-center gap-3">
            <span className="w-9 shrink-0 font-tech text-xs font-bold text-neon">{i + 1}限</span>
            <input
              value={timetable[day][i] ?? ""}
              maxLength={30}
              list="subject-list"
              placeholder="授業なし"
              onChange={(e) => setCell(day, i, e.target.value)}
              className={`${inputCls} py-2 text-sm`}
            />
          </label>
        ))}
        <datalist id="subject-list">
          {known.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
        {day > 1 && (
          <button type="button" onClick={() => copyFrom(day - 1)} className="text-xs font-bold text-mute underline decoration-dotted">
            {WEEKDAYS[day - 1]}曜日と同じにする
          </button>
        )}
      </div>
      </div>

      <div>
        <p className="mb-1.5 text-[11px] font-bold text-mute">1週間の一覧</p>
        <div className="overflow-hidden rounded-xl border border-line">
          <table className="w-full table-fixed border-collapse text-center text-[10px] lg:text-xs">
            <thead>
              <tr className="bg-panel2">
                <th className="w-7 py-1 font-tech text-mute" />
                {SCHOOL_DAYS.map((d) => (
                  <th key={d} className={`py-1 font-black ${d === day ? "text-neon" : "text-mute"}`}>
                    {WEEKDAYS[d]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: periods }, (_, i) => (
                <tr key={i} className="border-t border-line">
                  <td className="py-1 font-tech text-mute">{i + 1}</td>
                  {SCHOOL_DAYS.map((d) => {
                    const s = timetable[d][i]?.trim();
                    return (
                      <td key={d} onClick={() => setDay(d)} className={`cursor-pointer truncate border-l border-line px-0.5 py-1.5 ${s ? "bg-neon/10 font-bold text-fg" : "text-line"}`}>
                        {s ? <><span className="lg:hidden">{s.slice(0, 4)}</span><span className="hidden lg:inline">{s.slice(0, 7)}</span></> : "・"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
