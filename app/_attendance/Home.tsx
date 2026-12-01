"use client";

import { useState } from "react";
import {
  STAGE_LABEL,
  dayProgress,
  formatDate,
  hasTimetable,
  levelInfo,
  moodOf,
  settingsOf,
  stageOf,
  subjectStats,
  summarize,
  toDateStr,
  type Summary,
} from "@/lib/attendance/calc";
import { speciesInfo, normalizeSpecies } from "@/lib/attendance/species";
import type { DayRecord, PeriodRecord, Status, UserData } from "@/lib/attendance/types";
import Character from "./Character";
import RateGauge from "./RateGauge";
import { Card, RateBar, RecordEditor, STATUS_META, Title, accentText, btnGhost, btnPrimary, rateColor, type Send } from "./parts";

export type Tab = "home" | "subjects" | "timetable" | "log" | "settings";

function speech(s: Summary, recordedToday: boolean, mood: ReturnType<typeof moodOf>): string {
  if (s.days === 0) return "はじめまして！授業に出るほど成長していくよ。";
  if (!recordedToday) return "今日の出席、記録しておこう。";
  if (mood === "sad") return "出席率が基準を下回ってるよ。少しずつ取り戻そう。";
  if (s.streak >= 5) return `${s.streak}日連続で全部出席！すごい！`;
  if (mood === "happy") return "いい調子！この調子でいこう。";
  return "ギリギリセーフ。気をつけていこう。";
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
  const todayInfo = dayProgress(data, today);
  const risky = subjectStats(data).filter((x) => x.level === "danger" || x.level === "warn");

  return (
    <>
      {!hasTimetable(data) && (
        <Card accent="bg-amber">
          <p className="mb-3 text-sm">
            <span className="font-black text-amber">時間割が未登録です。</span>
            <br />
            登録すると、コマごとの記録と科目別の出席率が使えるようになります。
          </p>
          <button type="button" onClick={() => go("timetable")} className={btnPrimary}>
            時間割を登録する
          </button>
        </Card>
      )}

      {!todayRec && todayInfo.slots.length > 0 && now.getHours() >= 15 && (
        <div className="rounded-xl border border-neon/50 bg-neon/10 px-4 py-3 text-center text-sm font-bold text-neon">
          今日の出席をまだ記録していません
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <div className="space-y-4">
      {!data.auth ? (
        <Hint storageKey="attend-account-hint-closed" title="アカウントを作ろう" body="IDとパスワードで、スマホとPCから同じデータを使えます。" go={go} />
      ) : (
        !data.notify?.enabled && <Hint storageKey="attend-notify-hint-closed" title="通知をオンにしよう" body={`記録を忘れていたら、毎日${data.notify?.time ?? "18:00"}にお知らせします。`} go={go} />
      )}
      <TodayCheck data={data} date={today} record={todayRec} saving={saving} send={send} go={go} />
      </div>

      <div className="space-y-4">
      {/* キャラクター */}
      <Card>
        <div className="flex items-center justify-between">
          <span className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold" style={{ color: accentText(accent), borderColor: accentText(accent) }}>
            {STAGE_LABEL[stage]}
          </span>
          {s.streak > 0 && <span className="text-xs font-bold text-amber">{s.streak}日連続で皆勤</span>}
        </div>
        <div className="mx-auto h-52 w-52">
          <Character species={species} stage={stage} level={lv.level} mood={mood} />
        </div>
        <p className="text-center text-2xl font-black">{data.charName}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="font-tech text-sm font-black">Lv.{lv.level}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${(lv.current / lv.next) * 100}%`, background: accent, boxShadow: `0 0 6px ${accent}66` }}
            />
          </div>
          <span className="font-tech text-[10px] text-mute">
            {lv.current}/{lv.next}
          </span>
        </div>
        <p className="mt-3 rounded-xl bg-panel2 px-3 py-2 text-sm">{speech(s, !!todayRec || todayInfo.slots.length === 0, mood)}</p>
      </Card>

      {/* 全体の出席率 */}
      <Card>
        <Title>全体の出席率</Title>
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
            {s.official > 0 && (
              <>
                <dt className="text-mute">公欠</dt>
                <dd className="text-right font-tech font-bold text-violet">{s.official}</dd>
              </>
            )}
            {s.lateAsAbsent > 0 && <dd className="col-span-2 text-right text-[11px] text-mute">遅刻{s.lateAsAbsent * st.latePerAbsent}回→欠席{s.lateAsAbsent}</dd>}
          </dl>
        </div>
        <Advice s={s} required={st.requiredRate} />
        <RecentStrip data={data} />
      </Card>

      {risky.length > 0 && (
        <Card accent="bg-hot">
          <Title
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
      </div>
      </div>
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
  if (!r || r.total === 0) return "bg-line";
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
      <p className="mb-1.5 text-[11px] text-mute">直近2週間</p>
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

// ホームで一度だけ出す案内（×で閉じたら二度と出さない）
function Hint({ storageKey, title, body, go }: { storageKey: string; title: string; body: string; go: (t: Tab) => void }) {
  const [closed, setClosed] = useState(() => {
    try {
      return typeof window === "undefined" || localStorage.getItem(storageKey) === "1";
    } catch {
      return true;
    }
  });
  if (closed) return null;
  const close = () => {
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
    setClosed(true);
  };
  return (
    <div className="flex items-center gap-3 rounded-xl border border-neon/40 bg-neon/5 px-4 py-3">
      <p className="flex-1 text-xs">
        <span className="font-bold text-neon">{title}</span>
        <br />
        {body}
      </p>
      <button type="button" onClick={() => go("settings")} className="rounded-lg bg-neon px-3 py-2 text-xs font-black text-ink">
        設定
      </button>
      <button type="button" onClick={close} aria-label="閉じる" className="px-1 text-lg leading-none text-mute">
        ×
      </button>
    </div>
  );
}

const QUICK: Status[] = ["present", "late", "absent"];
type Slot = { period: number; subject: string };

// 今日の時間割をコマごとに並べ、押した瞬間に保存する
function TodayCheck({ data, date, record, saving, send, go }: { data: UserData; date: string; record?: DayRecord; saving: boolean; send: Send; go: (t: Tab) => void }) {
  const [extra, setExtra] = useState(false);
  const [earlyOpen, setEarlyOpen] = useState(false);
  const recorded = record?.periods ?? [];
  const cancelled = record?.cancelled ?? [];
  const { slots, special } = dayProgress(data, date);
  const legacy = record && !record.periods;
  const statusOf = (period: number) => recorded.find((p) => p.period === period)?.status;
  const isCancelled = (period: number) => cancelled.includes(period);
  const active = slots.filter((s) => !isCancelled(s.period));
  const done = slots.filter((s) => statusOf(s.period) || isCancelled(s.period)).length;
  // まだ押していないコマ（休講を除く）
  const unrecorded = active.filter((s) => !statusOf(s.period));

  const save = (periods: PeriodRecord[], cancel: number[], message: string) =>
    send({ type: "record", date, periods: [...periods].sort((a, b) => a.period - b.period), cancelled: cancel }, message);

  const tap = (slot: Slot, status: Status) => {
    const same = statusOf(slot.period) === status;
    const others = recorded.filter((p) => p.period !== slot.period);
    save(same ? others : [...others, { ...slot, status }], cancelled.filter((n) => n !== slot.period), `${slot.period}限 ${slot.subject}：${same ? "取り消し" : STATUS_META[status].label}`);
  };

  const toggleCancel = (slot: Slot) => {
    const on = isCancelled(slot.period);
    save(
      recorded.filter((p) => p.period !== slot.period),
      on ? cancelled.filter((n) => n !== slot.period) : [...cancelled, slot.period],
      `${slot.period}限 ${slot.subject}：${on ? "休講を取り消し" : "休講"}`,
    );
  };

  // ◯限で終わり：それより後のコマを休講にする
  const endAt = (last: number) => {
    const after = slots.filter((s) => s.period > last).map((s) => s.period);
    save(
      recorded.filter((p) => p.period <= last),
      [...new Set([...cancelled.filter((n) => n <= last), ...after])],
      `今日は${last}限で終わり。${after.length}コマを休講にしました`,
    );
    setEarlyOpen(false);
  };

  const lastPeriods = slots.slice(0, -1).map((s) => s.period);

  return (
    <Card>
      <Title
        right={
          <div className="text-right">
            <p className="font-tech text-xs text-mute">{formatDate(date)}</p>
            {slots.length > 0 && !legacy && (
              <p className={`text-[11px] font-bold ${done === slots.length ? "text-volt" : "text-neon"}`}>
                {done}/{slots.length} 記録済み
              </p>
            )}
          </div>
        }
      >
        今日の時間割
      </Title>

      {special?.kind === "note" && slots.length > 0 && (
        <p className="mb-3 rounded-lg border border-amber/50 bg-amber/10 px-3 py-2 text-xs font-bold text-amber">今日は{special.label}の日です</p>
      )}

      {legacy ? (
        <div className="space-y-3">
          <p className="rounded-lg border border-volt/40 bg-ink/60 px-3 py-2 text-sm font-bold text-volt">
            記録済み：{record.total}コマ中 出席{record.total - record.absent}
            {record.late > 0 && `（遅刻${record.late}）`}
            {record.absent > 0 && ` ／ 欠席${record.absent}`}
          </p>
          <button type="button" onClick={() => go("log")} className={`${btnGhost} w-full`}>
            「記録」タブで修正する
          </button>
        </div>
      ) : slots.length > 0 ? (
        <>
          <ul className="space-y-2.5">
            {slots.map((s) => {
              const cur = statusOf(s.period);
              const off = isCancelled(s.period);
              return (
                <li key={s.period} className={`rounded-xl border p-3 transition ${off ? "border-line bg-ink/30 opacity-60" : cur ? "border-line bg-ink/40" : "border-neon/30 bg-ink/70"}`}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className="font-tech text-sm font-black text-neon">{s.period}</span>
                    <span className="text-[10px] text-mute">限</span>
                    <span className={`flex-1 truncate font-bold ${off ? "line-through" : ""}`}>{s.subject}</span>
                    <span className={`text-xs font-black ${!off && cur ? STATUS_META[cur].color : "text-mute"}`}>{off ? "休講" : cur ? `✔ ${STATUS_META[cur].label}` : "未記録"}</span>
                  </div>
                  {!off && (
                    <div className="grid grid-cols-3 gap-2">
                      {QUICK.map((st) => {
                        const on = cur === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={saving}
                            aria-pressed={on}
                            onClick={() => tap(s, st)}
                            className={`h-11 rounded-lg border text-sm font-black transition active:scale-95 disabled:opacity-60 ${
                              on ? STATUS_META[st].on : `border-line bg-panel2 ${STATUS_META[st].color}`
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-2 flex justify-end gap-2">
                    {!off && (
                      <button
                        type="button"
                        disabled={saving}
                        aria-pressed={cur === "official"}
                        onClick={() => tap(s, "official")}
                        className={`rounded-md border px-3 py-1 text-xs font-bold transition disabled:opacity-60 ${cur === "official" ? STATUS_META.official.on : "border-line text-violet"}`}
                      >
                        公欠
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={saving}
                      aria-pressed={off}
                      onClick={() => toggleCancel(s)}
                      className={`rounded-md border px-3 py-1 text-xs font-bold transition disabled:opacity-60 ${off ? "border-mute bg-mute text-ink" : "border-line text-mute"}`}
                    >
                      {off ? "休講を取り消す" : "休講"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* 記録済みのコマ（遅刻・公欠など）は上書きせず、未記録のコマだけ出席にする */}
          {unrecorded.length > 0 && (
            <button
              type="button"
              disabled={saving}
              onClick={() => save([...recorded, ...unrecorded.map((s) => ({ ...s, status: "present" as Status }))], cancelled, unrecorded.length === active.length ? "全コマ出席！ナイス" : `残り${unrecorded.length}コマを出席で記録しました`)}
              className={`${btnPrimary} mt-3`}
            >
              {unrecorded.length === active.length ? "全部出席で記録" : `残り${unrecorded.length}コマを出席で記録`}
            </button>
          )}

          {/* 早く終わった日 */}
          {lastPeriods.length > 0 && (
            <div className="mt-3">
              {earlyOpen ? (
                <div className="rounded-xl border border-line bg-ink/50 p-3">
                  <p className="mb-2 text-xs font-bold">何限で終わりましたか？（それより後は休講になります）</p>
                  <div className="flex flex-wrap gap-2">
                    {lastPeriods.includes(3) && (
                      <button type="button" disabled={saving} onClick={() => endAt(3)} className={`${btnGhost} border-neon/50 py-2 text-neon`}>
                        午前で終わり（3限まで）
                      </button>
                    )}
                    {lastPeriods
                      .filter((n) => n !== 3)
                      .map((n) => (
                        <button key={n} type="button" disabled={saving} onClick={() => endAt(n)} className={`${btnGhost} py-2`}>
                          {n}限まで
                        </button>
                      ))}
                  </div>
                  <button type="button" onClick={() => setEarlyOpen(false)} className="mt-2 text-xs font-bold text-mute">
                    閉じる
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setEarlyOpen(true)} className={`${btnGhost} w-full`}>
                  今日は早く終わった（午前のみ など）
                </button>
              )}
            </div>
          )}
          <p className="mt-3 text-center text-[11px] text-mute">押すとすぐ保存されます ／ もう一度押すと取り消し</p>
        </>
      ) : extra ? (
        <>
          <RecordEditor initial={{ total: settingsOf(data).komaPerDay, absent: 0, late: 0 }} saving={saving} onSave={(v) => send({ type: "record", date, ...v }, "記録しました")} />
          <button type="button" onClick={() => setExtra(false)} className="mt-3 text-xs font-bold text-mute">
            ‹ もどる
          </button>
        </>
      ) : (
        <div className="space-y-3 text-center">
          {special && special.kind !== "note" ? (
            <div className="py-2">
              <p className="text-2xl font-black">{special.label}</p>
              <p className="mt-1 text-sm text-mute">{special.kind === "off" ? "今日は学校がお休みです。ゆっくり休もう！" : "今日はふだんの時間割の授業はありません。"}</p>
            </div>
          ) : (
            <p className="text-sm text-mute">{hasTimetable(data) ? "時間割では、今日は授業がありません。" : "時間割を登録すると、ここに今日の授業が表示されます。"}</p>
          )}
          <button type="button" onClick={() => (hasTimetable(data) ? setExtra(true) : go("timetable"))} className={`${btnGhost} w-full`}>
            {hasTimetable(data) ? "臨時の授業を記録する" : "時間割を登録する"}
          </button>
        </div>
      )}
    </Card>
  );
}
