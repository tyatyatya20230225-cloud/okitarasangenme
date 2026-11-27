"use client";

import { useState } from "react";
import {
  STAGE_LABEL,
  formatDate,
  hasTimetable,
  levelInfo,
  moodOf,
  settingsOf,
  slotsOf,
  stageOf,
  subjectStats,
  summarize,
  toDateStr,
  type Summary,
} from "@/lib/attendance/calc";
import { speciesInfo, normalizeSpecies } from "@/lib/attendance/species";
import type { DayRecord, UserData } from "@/lib/attendance/types";
import Character from "./Character";
import PeriodEditor from "./PeriodEditor";
import RateGauge from "./RateGauge";
import { Card, RateBar, RecordEditor, STATUS_META, Title, btnGhost, btnPrimary, rateColor, type Send } from "./parts";

export type Tab = "home" | "subjects" | "timetable" | "log" | "settings";

function speech(s: Summary, recordedToday: boolean, mood: ReturnType<typeof moodOf>): string {
  if (s.days === 0) return "起動完了。授業に出るほどオレは強くなる。";
  if (!recordedToday) return "今日の戦果を報告してくれ。";
  if (mood === "sad") return "出席率が基準割れだ…このままだと進級が危ない。";
  if (s.streak >= 5) return `${s.streak}日連続フル出席。最強だな。`;
  if (mood === "happy") return "いい調子だ。この勢いでいくぞ。";
  return "ギリギリだ。油断するなよ。";
}

export default function Home({ data, saving, send, go }: { data: UserData; saving: boolean; send: Send; go: (t: Tab) => void }) {
  const s = summarize(data);
  const st = settingsOf(data);
  const lv = levelInfo(s.xp);
  const stage = stageOf(lv.level);
  const mood = moodOf(s.rate, st.requiredRate);
  const species = normalizeSpecies(data.species);
  const accent = speciesInfo(species).accent;
  const now = new Date();
  const today = toDateStr(now);
  const todayRec = data.records[today];
  const risky = subjectStats(data).filter((x) => x.level === "danger" || x.level === "warn");

  return (
    <>
      {!hasTimetable(data) && (
        <Card accent="bg-amber">
          <p className="mb-3 text-sm">
            <span className="font-display text-amber">時間割が未登録です。</span>
            <br />
            登録すると、コマごとの記録と科目別の出席率が使えるようになります。
          </p>
          <button type="button" onClick={() => go("timetable")} className={btnPrimary}>
            時間割を登録する
          </button>
        </Card>
      )}

      {!todayRec && now.getHours() >= 15 && (
        <div className="animate-glow rounded-xl border border-neon/60 bg-neon/10 px-4 py-3 text-center text-sm font-bold text-neon">
          本日のミッション：出席を記録せよ
        </div>
      )}

      {/* キャラクター */}
      <Card>
        <div className="flex items-center justify-between">
          <span className="rounded border px-2 py-0.5 font-tech text-[10px] font-bold tracking-[0.2em]" style={{ color: accent, borderColor: accent }}>
            {STAGE_LABEL[stage]}
          </span>
          {s.streak > 0 && <span className="font-tech text-xs font-bold text-amber">STREAK ×{s.streak}</span>}
        </div>
        <div className="mx-auto h-52 w-52">
          <Character species={species} stage={stage} level={lv.level} mood={mood} />
        </div>
        <p className="text-center font-display text-2xl tracking-wide">{data.charName}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="font-tech text-sm font-black">LV.{String(lv.level).padStart(2, "0")}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${(lv.current / lv.next) * 100}%`, background: accent, boxShadow: `0 0 10px ${accent}` }}
            />
          </div>
          <span className="font-tech text-[10px] text-mute">
            {lv.current}/{lv.next}
          </span>
        </div>
        <p className="mt-3 rounded-lg border border-line bg-ink/60 px-3 py-2 text-sm">
          <span className="mr-1 font-tech" style={{ color: accent }}>
            &gt;
          </span>
          {speech(s, !!todayRec, mood)}
        </p>
      </Card>

      <TodayCheck key={today + (todayRec ? JSON.stringify(todayRec) : "")} data={data} date={today} record={todayRec} saving={saving} send={send} />

      {/* 全体の出席率 */}
      <Card>
        <Title en="OVERALL">全体の出席率</Title>
        <div className="flex items-center gap-4">
          <div className="h-36 w-36 shrink-0">
            <RateGauge rate={s.rate} required={st.requiredRate} />
          </div>
          <dl className="grid flex-1 grid-cols-2 gap-y-1.5 text-sm">
            <dt className="text-mute">出席</dt>
            <dd className="text-right font-tech font-bold">
              {s.attended}/{s.total}
            </dd>
            <dt className="text-mute">欠席</dt>
            <dd className="text-right font-tech font-bold text-hot">{s.absent}</dd>
            <dt className="text-mute">遅刻</dt>
            <dd className="text-right font-tech font-bold text-amber">{s.late}</dd>
            {s.lateAsAbsent > 0 && <dd className="col-span-2 text-right text-[11px] text-mute">遅刻{s.lateAsAbsent * st.latePerAbsent}回→欠席{s.lateAsAbsent}</dd>}
          </dl>
        </div>
        <Advice s={s} required={st.requiredRate} />
        <RecentStrip data={data} />
      </Card>

      {risky.length > 0 && (
        <Card accent="bg-hot">
          <Title
            en="WARNING"
            right={
              <button type="button" onClick={() => go("subjects")} className="text-xs font-bold text-neon">
                科目別を見る ›
              </button>
            }
          >
            要注意の科目
          </Title>
          <ul className="space-y-3">
            {risky.slice(0, 3).map((x) => (
              <li key={x.subject}>
                <div className="mb-1 flex items-baseline justify-between text-sm">
                  <span className="truncate font-bold">{x.subject}</span>
                  <span className="font-tech font-bold" style={{ color: rateColor(x.rate, st.requiredRate) }}>
                    {x.rate?.toFixed(1)}%
                  </span>
                </div>
                <RateBar rate={x.rate} required={st.requiredRate} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function Advice({ s, required }: { s: Summary; required: number }) {
  const items: { tone: "ok" | "warn" | "bad"; text: string }[] = [];
  if (s.total === 0) {
    items.push({ tone: "ok", text: "まだ記録がありません。今日の出席から記録しよう。" });
  } else if (s.needStreak > 0) {
    items.push({
      tone: "bad",
      text: Number.isFinite(s.needStreak) ? `基準${required}%割れ。あと ${s.needStreak}コマ 連続出席で回復` : `基準${required}%を下回っています`,
    });
  }
  if (s.canSkip !== null) {
    if (s.canSkip < 0) items.push({ tone: "bad", text: `学期全体で欠席が ${-s.canSkip}コマ オーバー。担任の先生に相談しよう` });
    else if (s.canSkip <= 5) items.push({ tone: "warn", text: `学期の残りで休めるのは あと ${s.canSkip}コマ` });
    else items.push({ tone: "ok", text: `学期の残りで休めるのは あと ${s.canSkip}コマ` });
  }
  if (items.length === 0) return null;
  const tone = { ok: "border-volt/40 text-volt", warn: "border-amber/50 text-amber", bad: "border-hot/60 text-hot" };
  return (
    <ul className="mt-4 space-y-2">
      {items.map((it) => (
        <li key={it.text} className={`rounded-lg border bg-ink/60 px-3 py-2 text-sm font-bold ${tone[it.tone]}`}>
          {it.text}
        </li>
      ))}
    </ul>
  );
}

export function dayColor(r: DayRecord | undefined): string {
  if (!r) return "bg-line";
  if (r.absent >= r.total) return "bg-hot";
  if (r.absent > 0) return "bg-amber";
  if (r.late > 0) return "bg-amber/50";
  return "bg-volt";
}

function RecentStrip({ data }: { data: UserData }) {
  const d = new Date();
  const days = Array.from({ length: 14 }, (_, i) => toDateStr(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 13 + i)));
  return (
    <div className="mt-4">
      <p className="mb-1.5 font-tech text-[10px] tracking-[0.3em] text-mute">LAST 14 DAYS</p>
      <div className="grid grid-cols-14 gap-1">
        {days.map((day) => (
          <div key={day} title={formatDate(day)} className={`aspect-square rounded-sm ${dayColor(data.records[day])}`} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-mute">
        {(
          [
            ["bg-volt", "皆勤"],
            ["bg-amber/50", "遅刻"],
            ["bg-amber", "一部欠席"],
            ["bg-hot", "全欠席"],
            ["bg-line", "記録なし"],
          ] as const
        ).map(([c, t]) => (
          <span key={t} className="flex items-center gap-1">
            <span className={`h-2 w-2 rounded-sm ${c}`} />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function TodayCheck({ data, date, record, saving, send }: { data: UserData; date: string; record?: DayRecord; saving: boolean; send: Send }) {
  const [editing, setEditing] = useState(false);
  const [extra, setExtra] = useState(false);
  const slots = record?.periods ? record.periods.map(({ period, subject }) => ({ period, subject })) : slotsOf(data.timetable, new Date().getDay());
  // 記録済みで休講にしたコマも選び直せるよう、時間割のコマを合わせて表示
  const allSlots = [...slotsOf(data.timetable, new Date().getDay()), ...slots].filter((s, i, a) => a.findIndex((x) => x.period === s.period) === i).sort((a, b) => a.period - b.period);

  const save = async (body: Record<string, unknown>) => {
    const ok = await send({ type: "record", date, ...body }, "記録完了。経験値を獲得！");
    if (ok) {
      setEditing(false);
      setExtra(false);
    }
  };

  return (
    <Card>
      <Title en="DAILY MISSION" right={<span className="font-tech text-xs text-mute">{formatDate(date)}</span>}>
        今日の出席チェック
      </Title>

      {record && !editing ? (
        <div className="space-y-3">
          {record.periods ? (
            <ul className="space-y-1.5">
              {record.periods.map((p) => (
                <li key={p.period} className="flex items-center gap-3 rounded-lg border border-line bg-ink/50 px-3 py-2 text-sm">
                  <span className="font-tech text-xs text-neon">{p.period}限</span>
                  <span className="flex-1 truncate font-bold">{p.subject}</span>
                  <span className={`font-black ${STATUS_META[p.status].color}`}>{STATUS_META[p.status].label}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-volt/40 bg-ink/60 px-3 py-2 text-sm font-bold text-volt">
              記録済み：{record.total}コマ中 出席{record.total - record.absent}
              {record.late > 0 && `（遅刻${record.late}）`}
              {record.absent > 0 && ` ／ 欠席${record.absent}`}
            </p>
          )}
          <button type="button" onClick={() => setEditing(true)} className={`${btnGhost} w-full`}>
            記録を修正する
          </button>
        </div>
      ) : allSlots.length > 0 && !(record && !record.periods) ? (
        <>
          <PeriodEditor slots={allSlots} initial={record?.periods} saving={saving} onSave={(periods) => save({ periods })} />
          {record && (
            <button type="button" onClick={() => setEditing(false)} className="mt-3 text-xs font-bold text-mute">
              ‹ もどる
            </button>
          )}
        </>
      ) : extra || record ? (
        <>
          <RecordEditor initial={record ?? { total: settingsOf(data).komaPerDay, absent: 0, late: 0 }} saving={saving} onSave={(v) => save(v)} />
          <div className="mt-3 flex justify-between text-xs font-bold">
            <button type="button" onClick={() => (record ? setEditing(false) : setExtra(false))} className="text-mute">
              ‹ もどる
            </button>
            {record && (
              <button type="button" disabled={saving} onClick={() => send({ type: "deleteRecord", date }, "記録を削除しました")} className="text-hot">
                記録を削除
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-3 text-center">
          <p className="text-sm text-mute">時間割では、今日は授業がありません。</p>
          <button type="button" onClick={() => setExtra(true)} className={`${btnGhost} w-full`}>
            臨時の授業を記録する
          </button>
        </div>
      )}
    </Card>
  );
}
