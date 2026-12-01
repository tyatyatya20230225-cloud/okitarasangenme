"use client";

import { useState } from "react";
import { formatDate, settingsOf, slotsOf, sortedRecords, toDateStr, weekdayOf } from "@/lib/attendance/calc";
import { specialDay } from "@/lib/attendance/calendar";
import type { UserData } from "@/lib/attendance/types";
import { dayColor } from "./Home";
import PeriodEditor from "./PeriodEditor";
import { Card, RecordEditor, STATUS_META, Title, inputCls, type Send } from "./parts";

export default function Log({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const [date, setDate] = useState(() => toDateStr(new Date()));
  const recs = sortedRecords(data).reverse();
  const rec = date ? data.records[date] : undefined;

  const ttSlots = date ? slotsOf(data.timetable, weekdayOf(date)) : [];
  const slots = [...ttSlots, ...(rec?.periods ?? []).map(({ period, subject }) => ({ period, subject }))]
    .filter((s, i, a) => a.findIndex((x) => x.period === s.period) === i)
    .sort((a, b) => a.period - b.period);
  const special = date ? specialDay(date, settingsOf(data).calendar) : null;
  const usePeriods = slots.length > 0 && !(rec && !rec.periods);

  const save = (body: Record<string, unknown>) => send({ type: "record", date, ...body }, `${formatDate(date)}を記録しました`);

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <Card>
        <Title>過去の日を記録・修正</Title>
        <label className="mb-4 flex items-center justify-between gap-3 text-sm text-mute">
          <span className="shrink-0">日付</span>
          <input type="date" value={date} max={toDateStr(new Date())} onChange={(e) => setDate(e.target.value)} className={`${inputCls} w-auto [color-scheme:dark]`} />
        </label>
        {special && special.kind !== "note" && (
          <p className="mb-3 rounded-lg border border-amber/50 bg-amber/10 px-3 py-2 text-xs font-bold text-amber">
            この日は「{special.label}」です{special.kind === "off" ? "（お休み）" : "（ふだんの時間割なし）"}。授業があった場合だけ記録してください。
          </p>
        )}
        {date &&
          (usePeriods ? (
            <PeriodEditor key={date + JSON.stringify(rec)} slots={slots} initial={rec?.periods} initialCancelled={rec?.cancelled} saving={saving} onSave={(periods, cancelled) => save({ periods, cancelled })} submitLabel={rec ? "上書き保存" : "記録する"} />
          ) : (
            <>
              {slots.length === 0 && !rec && <p className="mb-3 text-xs text-mute">時間割ではこの日は授業なし。臨時の授業ならコマ数で記録できます。</p>}
              <RecordEditor
                key={date + JSON.stringify(rec)}
                initial={rec ?? { total: settingsOf(data).komaPerDay, absent: 0, late: 0 }}
                saving={saving}
                onSave={(v) => save(v)}
                submitLabel={rec ? "上書き保存" : "記録する"}
              />
            </>
          ))}
      </Card>

      <Card>
        <Title>これまでの記録（{recs.length}日）</Title>
        {recs.length === 0 && <p className="text-sm text-mute">まだ記録がありません</p>}
        <ul className="divide-y divide-line">
          {recs.map((r) => (
            <li key={r.date} className="py-2.5">
              <div className="flex items-center gap-3">
                <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${dayColor(r)}`} />
                <span className="w-20 font-tech text-xs font-bold">{formatDate(r.date)}</span>
                <span className="flex-1 text-xs text-mute">
                  {r.total > 0 ? (
                    <>
                      出席 <b className="font-tech text-fg">{r.total - r.absent}/{r.total}</b>
                      {r.late > 0 && <> ・遅刻{r.late}</>}
                    </>
                  ) : (
                    "全部休講"
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDate(r.date);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-xs font-bold text-neon"
                >
                  修正
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    if (confirm(`${formatDate(r.date)}の記録を削除しますか？`)) send({ type: "deleteRecord", date: r.date }, "記録を削除しました");
                  }}
                  className="text-xs font-bold text-hot"
                >
                  削除
                </button>
              </div>
              {r.periods && (
                <div className="mt-1.5 flex flex-wrap gap-1 pl-5">
                  {(r.cancelled ?? []).length > 0 && (
                    <span className="rounded border border-line bg-ink/60 px-1.5 py-0.5 text-[10px] text-mute">{r.cancelled!.join("・")}限 休講</span>
                  )}
                  {r.periods.map((p) => (
                    <span key={p.period} className={`rounded border border-line bg-ink/60 px-1.5 py-0.5 text-[10px] ${STATUS_META[p.status].color}`}>
                      {p.period}.{p.subject.slice(0, 6)} {STATUS_META[p.status].short}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
