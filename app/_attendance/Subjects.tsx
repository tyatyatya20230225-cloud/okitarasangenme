"use client";

import { settingsOf, subjectStats, type SubjectStat } from "@/lib/attendance/calc";
import type { UserData } from "@/lib/attendance/types";
import type { Tab } from "./Home";
import { Card, RateBar, Title, btnPrimary, glowOf, rateColor } from "./parts";

const LEVEL_META: Record<SubjectStat["level"], { tag: string; cls: string }> = {
  danger: { tag: "危険", cls: "border-hot text-hot" },
  warn: { tag: "注意", cls: "border-amber text-amber" },
  ok: { tag: "安全", cls: "border-volt text-volt" },
  none: { tag: "記録なし", cls: "border-line text-mute" },
};

function message(x: SubjectStat, required: number): string {
  if (x.total === 0) return "まだ記録がありません";
  if (x.canSkip !== null && x.canSkip < 0) return `欠席が ${-x.canSkip}コマ オーバー。先生に相談しよう`;
  if (x.needStreak > 0) return Number.isFinite(x.needStreak) ? `基準${required}%割れ。あと ${x.needStreak}コマ 連続出席で回復` : "基準を下回っています";
  if (x.canSkip !== null) return `学期の残りで休めるのは あと ${x.canSkip}コマ`;
  return "基準クリア中";
}

export default function Subjects({ data, go }: { data: UserData; go: (t: Tab) => void }) {
  const st = settingsOf(data);
  const stats = subjectStats(data);
  const danger = stats.filter((x) => x.level === "danger").length;

  if (stats.length === 0) {
    return (
      <Card accent="bg-amber">
        <Title>科目別の出席率</Title>
        <p className="mb-4 text-sm text-mute">時間割を登録して、コマごとに出席を記録すると、科目ごとの出席率がここに表示されます。</p>
        <button type="button" onClick={() => go("timetable")} className={btnPrimary}>
          時間割を登録する
        </button>
      </Card>
    );
  }

  return (
    <>
      <Card accent={danger ? "bg-hot" : "bg-volt"}>
        <Title>科目別の出席率</Title>
        <div className="grid grid-cols-3 gap-2 text-center">
          {(
            [
              ["危険", stats.filter((x) => x.level === "danger").length, "text-hot"],
              ["注意", stats.filter((x) => x.level === "warn").length, "text-amber"],
              ["安全", stats.filter((x) => x.level === "ok").length, "text-volt"],
            ] as const
          ).map(([label, n, cls]) => (
            <div key={label} className="rounded-xl border border-line bg-ink/60 py-2">
              <p className={`font-tech text-2xl font-black ${cls}`}>{n}</p>
              <p className="text-[11px] font-bold text-mute">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] leading-relaxed text-mute">
          基準 {st.requiredRate}% ／ {st.latePerAbsent > 0 ? `遅刻${st.latePerAbsent}回で欠席1回` : "遅刻は欠席に換算しない"}
          {st.termWeeks > 0 && ` ／ 休める数は「週のコマ数 × ${st.termWeeks}週」から計算`}
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {stats.map((x) => {
        const meta = LEVEL_META[x.level];
        return (
          <Card key={x.subject} accent={x.level === "danger" ? "bg-hot" : x.level === "warn" ? "bg-amber" : x.level === "ok" ? "bg-volt" : "bg-line"}>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${meta.cls}`}>{meta.tag}</span>
                <h3 className="mt-1.5 truncate text-lg font-black">{x.subject}</h3>
                {x.weekly > 0 && <p className="text-[11px] text-mute">週{x.weekly}コマ</p>}
              </div>
              <p className="shrink-0 font-tech text-3xl font-black" style={{ color: rateColor(x.rate, st.requiredRate), textShadow: `0 0 12px ${glowOf(rateColor(x.rate, st.requiredRate), 40)}` }}>
                {x.rate === null ? "--" : x.rate.toFixed(1)}
                <span className="text-sm text-mute">%</span>
              </p>
            </div>
            <RateBar rate={x.rate} required={st.requiredRate} />
            <div className="mt-3 flex gap-4 text-xs text-mute">
              <span>
                出席 <b className="font-tech text-fg">{x.attended}/{x.total}</b>
              </span>
              <span>
                欠席 <b className="font-tech text-hot">{x.absent}</b>
              </span>
              <span>
                遅刻 <b className="font-tech text-amber">{x.late}</b>
              </span>
              {x.official > 0 && (
                <span>
                  公欠 <b className="font-tech text-violet">{x.official}</b>
                </span>
              )}
            </div>
            <p className={`mt-2 text-sm font-bold ${x.level === "danger" ? "text-hot" : x.level === "warn" ? "text-amber" : "text-fg"}`}>{message(x, st.requiredRate)}</p>
          </Card>
        );
      })}
      </div>
    </>
  );
}
