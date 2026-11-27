"use client";

import { useEffect, useState } from "react";
import {
  STAGE_LABEL,
  formatDate,
  levelInfo,
  moodOf,
  sortedRecords,
  stageOf,
  summarize,
  toDateStr,
  type Summary,
} from "@/lib/attendance/calc";
import { DEFAULT_SETTINGS, type DayRecord, type Settings, type UserData } from "@/lib/attendance/types";
import { DEFAULT_SPECIES, SPECIES, type SpeciesId } from "@/lib/attendance/species";
import Character from "./Character";
import RateGauge from "./RateGauge";
import { Card, RecordEditor, Stepper, type RecordValues } from "./parts";

const KEY = "shusseki-user-id";

type Status = "loading" | "setup" | "ready";
type Tab = "home" | "log" | "settings";

function readId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function writeId(id: string | null) {
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {}
}

async function api(body: Record<string, unknown>): Promise<UserData> {
  const res = await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "保存に失敗しました");
  return json;
}

async function fetchUser(id: string): Promise<UserData> {
  const res = await fetch(`/api/attendance?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "読み込みに失敗しました");
  return json;
}

export default function AttendanceApp() {
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<UserData | null>(null);
  const [tab, setTab] = useState<Tab>("home");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      await Promise.resolve();
      const id = readId();
      if (!id) return setStatus("setup");
      try {
        setData(await fetchUser(id));
        setStatus("ready");
      } catch {
        writeId(null);
        setStatus("setup");
      }
    })();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  async function send(body: Record<string, unknown>, message?: string) {
    if (!data) return;
    setSaving(true);
    setError("");
    try {
      const before = levelInfo(summarize(data).xp).level;
      const next = await api({ ...body, id: data.id });
      const after = levelInfo(summarize(next).xp).level;
      setData(next);
      if (after > before) {
        const evolved = stageOf(after) !== stageOf(before);
        setToast(evolved ? `🎉 ${next.charName}が「${STAGE_LABEL[stageOf(after)]}」に進化した！` : `⬆️ レベルアップ！ Lv.${after}`);
      } else if (message) {
        setToast(message);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function onCreated(d: UserData) {
    writeId(d.id);
    setData(d);
    setStatus("ready");
    setTab("home");
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-linear-to-b from-sky-100 via-violet-50 to-pink-100 px-4 pb-28 pt-8 font-rounded text-[#3b2f4a]">
      <header className="mb-6 text-center">
        <p className="inline-block -rotate-2 rounded-full bg-yellow-300 px-3 py-0.5 text-[11px] font-extrabold tracking-[0.3em] text-[#3b2f4a] shadow-[0_2px_0_#3b2f4a]">
          ATTENDANCE QUEST
        </p>
        <h1 className="mt-2 font-pop text-4xl tracking-wide" aria-label="しゅっせき育成">
          {[..."しゅっせき育成"].map((ch, i) => (
            <span
              key={i}
              aria-hidden
              className="inline-block [-webkit-text-stroke:6px_#3b2f4a] [paint-order:stroke_fill]"
              style={{
                color: ["#ff6b8f", "#ffb020", "#3ccf8e", "#4fb0ee", "#8f6bff", "#ff6b8f", "#ffb020"][i % 7],
                transform: `rotate(${i % 2 ? 4 : -4}deg) translateY(${i % 2 ? 2 : -2}px)`,
                textShadow: "0 4px 0 #3b2f4a",
              }}
            >
              {ch}
            </span>
          ))}
        </h1>
      </header>

      <main className="w-full max-w-md space-y-4">
        {status === "loading" && <p className="py-20 text-center text-[#7a7090]">読み込み中…</p>}
        {status === "setup" && <Setup onDone={onCreated} />}
        {status === "ready" && data && (
          <>
            {error && <p className="rounded-2xl bg-red-100 px-4 py-3 text-sm text-red-700">{error}</p>}
            {tab === "home" && <Home data={data} saving={saving} send={send} />}
            {tab === "log" && <Log data={data} saving={saving} send={send} />}
            {tab === "settings" && (
              <SettingsView
                data={data}
                saving={saving}
                send={send}
                onLogout={() => {
                  writeId(null);
                  setData(null);
                  setStatus("setup");
                }}
              />
            )}
          </>
        )}
      </main>

      {toast && (
        <div className="fixed left-1/2 top-6 z-50 -translate-x-1/2 animate-pop rounded-full bg-[#3b2f4a] px-5 py-3 text-sm font-bold text-white shadow-lg">
          {toast}
        </div>
      )}

      {status === "ready" && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-violet-100 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-md">
            {(
              [
                ["home", "🏠", "ホーム"],
                ["log", "📅", "きろく"],
                ["settings", "⚙️", "せってい"],
              ] as const
            ).map(([key, icon, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex flex-1 flex-col items-center py-3 text-xs font-bold transition ${tab === key ? "text-violet-600" : "text-[#9a92ad]"}`}
              >
                <span className="text-xl">{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}

type Send = (body: Record<string, unknown>, message?: string) => Promise<void>;

/* ---------------- ホーム ---------------- */

function speech(name: string, s: Summary, recordedToday: boolean, mood: ReturnType<typeof moodOf>): string {
  if (s.days === 0) return `はじめまして！${name}だよ。授業に出るとボクが育つよ！`;
  if (!recordedToday) return "きょうは学校いけた？ 記録してくれるとうれしいな";
  if (mood === "sad") return "このままだと進級があぶないよ…いっしょにがんばろう！";
  if (s.streak >= 5) return `${s.streak}日連続で皆勤！すごすぎる！`;
  if (mood === "happy") return "いい感じ！この調子でいこう！";
  return "ギリギリセーフ…油断は禁物だよ！";
}

function Home({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const s = summarize(data);
  const lv = levelInfo(s.xp);
  const stage = stageOf(lv.level);
  const mood = moodOf(s.rate, data.settings.requiredRate);
  const now = new Date();
  const today = toDateStr(now);
  const todayRec = data.records[today];
  const evening = now.getHours() >= 15;

  return (
    <>
      {!todayRec && evening && (
        <div className="animate-pulse rounded-2xl bg-[#3b2f4a] px-4 py-3 text-center text-sm font-bold text-white">
          🌙 1日おつかれさま！今日の出席を記録しよう
        </div>
      )}

      <Card className="text-center">
        <div className="relative mx-auto mb-1 w-fit rounded-2xl bg-violet-50 px-4 py-2 text-sm">
          {speech(data.charName, s, !!todayRec, mood)}
          <span className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-violet-50" />
        </div>
        <div className="mx-auto h-48 w-48">
          <Character species={data.species ?? DEFAULT_SPECIES} stage={stage} level={lv.level} mood={mood} />
        </div>
        <p className="text-lg font-pop">
          {data.charName}
          <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700">{STAGE_LABEL[stage]}</span>
        </p>
        <div className="mt-2 flex items-center gap-2 text-sm font-bold">
          <span>Lv.{lv.level}</span>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-violet-100">
            <div className="h-full rounded-full bg-linear-to-r from-violet-500 to-pink-400 transition-[width] duration-700" style={{ width: `${(lv.current / lv.next) * 100}%` }} />
          </div>
          <span className="text-xs text-[#7a7090] tabular-nums">
            {lv.current}/{lv.next}XP
          </span>
        </div>
        {s.streak > 0 && <p className="mt-2 text-sm font-bold text-orange-500">🔥 {s.streak}日連続 皆勤中！</p>}
      </Card>

      <TodayCheck key={today + (todayRec ? "r" : "n")} data={data} date={today} record={todayRec} saving={saving} send={send} />

      <Card>
        <h2 className="mb-3 font-pop">📊 いまの出席率</h2>
        <div className="flex items-center gap-4">
          <div className="h-36 w-36 shrink-0">
            <RateGauge rate={s.rate} required={data.settings.requiredRate} />
          </div>
          <dl className="grid flex-1 grid-cols-2 gap-x-2 gap-y-1 text-sm">
            <dt className="text-[#7a7090]">出席</dt>
            <dd className="text-right font-bold tabular-nums">
              {s.attended}/{s.total}
            </dd>
            <dt className="text-[#7a7090]">欠席</dt>
            <dd className="text-right font-bold tabular-nums">{s.absent}</dd>
            <dt className="text-[#7a7090]">遅刻</dt>
            <dd className="text-right font-bold tabular-nums">{s.late}</dd>
            {s.lateAsAbsent > 0 && (
              <dd className="col-span-2 text-right text-xs text-[#7a7090]">（遅刻{s.lateAsAbsent * data.settings.latePerAbsent}回 → 欠席{s.lateAsAbsent}）</dd>
            )}
          </dl>
        </div>
        <Advice s={s} required={data.settings.requiredRate} />
        <RecentStrip data={data} />
      </Card>
    </>
  );
}

function Advice({ s, required }: { s: Summary; required: number }) {
  const items: { tone: "ok" | "warn" | "bad"; text: string }[] = [];
  if (s.total === 0) {
    items.push({ tone: "ok", text: "まだ記録がないよ。今日の出席から記録してみよう！" });
  } else if (s.needStreak > 0) {
    items.push({
      tone: "bad",
      text: Number.isFinite(s.needStreak) ? `基準${required}%を下回っています！あと ${s.needStreak}コマ 連続で出席すると回復します` : `基準${required}%を下回っています`,
    });
  }
  if (s.canSkip !== null) {
    if (s.canSkip < 0) items.push({ tone: "bad", text: `学期全体で欠席が ${-s.canSkip}コマ オーバーしています。すぐ担任の先生に相談しよう` });
    else if (s.canSkip <= 5) items.push({ tone: "warn", text: `学期の残りで休めるのは あと ${s.canSkip}コマ だけ！` });
    else items.push({ tone: "ok", text: `学期の残りで休めるのは あと ${s.canSkip}コマ（でも休まないのが一番！）` });
  }
  if (items.length === 0) return null;
  const tone = { ok: "bg-emerald-50 text-emerald-800", warn: "bg-amber-50 text-amber-800", bad: "bg-red-50 text-red-700" };
  return (
    <ul className="mt-4 space-y-2">
      {items.map((it) => (
        <li key={it.text} className={`rounded-xl px-3 py-2 text-sm font-bold ${tone[it.tone]}`}>
          {it.text}
        </li>
      ))}
    </ul>
  );
}

function dayColor(r: DayRecord | undefined): string {
  if (!r) return "bg-[#ece8f4]";
  if (r.absent >= r.total) return "bg-red-400";
  if (r.absent > 0) return "bg-amber-400";
  if (r.late > 0) return "bg-yellow-300";
  return "bg-emerald-400";
}

function RecentStrip({ data }: { data: UserData }) {
  const days: string[] = [];
  const d = new Date();
  for (let i = 13; i >= 0; i--) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
    days.push(toDateStr(x));
  }
  return (
    <div className="mt-4">
      <p className="mb-1 text-xs text-[#7a7090]">直近2週間</p>
      <div className="grid grid-cols-14 gap-1">
        {days.map((day) => (
          <div key={day} title={formatDate(day)} className={`aspect-square rounded-md ${dayColor(data.records[day])}`} />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#7a7090]">
        <Legend c="bg-emerald-400" t="皆勤" />
        <Legend c="bg-yellow-300" t="遅刻" />
        <Legend c="bg-amber-400" t="一部欠席" />
        <Legend c="bg-red-400" t="全欠席" />
        <Legend c="bg-[#ece8f4]" t="記録なし" />
      </div>
    </div>
  );
}

function Legend({ c, t }: { c: string; t: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`h-2.5 w-2.5 rounded-sm ${c}`} />
      {t}
    </span>
  );
}

function TodayCheck({ data, date, record, saving, send }: { data: UserData; date: string; record?: DayRecord; saving: boolean; send: Send }) {
  const [detail, setDetail] = useState(false);
  const total = record?.total ?? data.settings.komaPerDay;

  const quick = (v: RecordValues, msg: string) => send({ type: "record", date, ...v }, msg);
  const qbtn = "rounded-2xl px-3 py-3 text-sm font-bold transition active:translate-y-0.5 disabled:opacity-50";

  return (
    <Card>
      <h2 className="font-pop">✅ 今日の出席チェック</h2>
      <p className="mb-3 text-xs text-[#7a7090]">{formatDate(date)}</p>

      {record && !detail ? (
        <div className="space-y-3">
          <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
            記録ずみ：{record.total}コマ中 出席{record.total - record.absent}
            {record.late > 0 && `（遅刻${record.late}）`}
            {record.absent > 0 && ` ／ 欠席${record.absent}`}
          </p>
          <button type="button" onClick={() => setDetail(true)} className="w-full text-sm font-bold text-violet-600 underline">
            記録を直す
          </button>
        </div>
      ) : detail ? (
        <div className="space-y-3">
          <RecordEditor
            initial={record ?? { total, absent: 0, late: 0 }}
            saving={saving}
            onSave={async (v) => {
              await quick(v, "記録したよ！");
              setDetail(false);
            }}
          />
          <div className="flex justify-between text-sm">
            <button type="button" onClick={() => setDetail(false)} className="font-bold text-[#7a7090]">
              もどる
            </button>
            {record && (
              <button type="button" disabled={saving} onClick={() => send({ type: "deleteRecord", date }, "今日の記録を消したよ")} className="font-bold text-red-500">
                今日は授業なし（記録を消す）
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => quick({ total, absent: 0, late: 0 }, `ナイス！${data.charName}がよろこんでる！`)}
            className={`${qbtn} col-span-2 bg-emerald-500 py-4 text-base text-white shadow-[0_4px_0_#047857]`}
          >
            🎉 ぜんぶ出席した！（{total}コマ）
          </button>
          <button type="button" disabled={saving} onClick={() => quick({ total, absent: 0, late: 1 }, "遅刻でも来たのはえらい！")} className={`${qbtn} bg-yellow-100 text-yellow-800`}>
            ⏰ 遅刻しちゃった
          </button>
          <button type="button" disabled={saving} onClick={() => setDetail(true)} className={`${qbtn} bg-amber-100 text-amber-800`}>
            🙈 一部休んだ
          </button>
          <button type="button" disabled={saving} onClick={() => quick({ total, absent: total, late: 0 }, `${data.charName}がしょんぼりしてる…明日はがんばろう`)} className={`${qbtn} bg-red-100 text-red-700`}>
            😴 ぜんぶ休んだ
          </button>
          <button type="button" disabled={saving} onClick={() => setDetail(true)} className={`${qbtn} bg-violet-100 text-violet-700`}>
            ✏️ くわしく入力
          </button>
        </div>
      )}
    </Card>
  );
}

/* ---------------- きろく ---------------- */

function Log({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [newDate, setNewDate] = useState(() => toDateStr(new Date()));
  const recs = sortedRecords(data).reverse();

  return (
    <>
      <Card>
        <h2 className="mb-3 font-pop">📝 過去の日を記録・修正</h2>
        <label className="mb-3 flex items-center justify-between gap-3 text-sm text-[#5d5370]">
          日付
          <input
            type="date"
            value={newDate}
            max={toDateStr(new Date())}
            onChange={(e) => setNewDate(e.target.value)}
            className="rounded-xl border border-violet-200 px-3 py-2 font-bold"
          />
        </label>
        {newDate && (
          <RecordEditor
            key={newDate + (data.records[newDate] ? "r" : "n")}
            initial={data.records[newDate] ?? { total: data.settings.komaPerDay, absent: 0, late: 0 }}
            saving={saving}
            onSave={(v) => send({ type: "record", date: newDate, ...v }, `${formatDate(newDate)}を記録したよ`)}
            submitLabel={data.records[newDate] ? "上書きする" : "記録する"}
          />
        )}
      </Card>

      <Card>
        <h2 className="mb-3 font-pop">📅 これまでの記録（{recs.length}日）</h2>
        {recs.length === 0 && <p className="text-sm text-[#7a7090]">まだ記録がありません</p>}
        <ul className="divide-y divide-violet-50">
          {recs.map((r) => (
            <li key={r.date} className="py-2">
              <div className="flex items-center gap-3">
                <span className={`h-3 w-3 shrink-0 rounded-full ${dayColor(r)}`} />
                <span className="w-20 text-sm font-bold">{formatDate(r.date)}</span>
                <span className="flex-1 text-sm text-[#5d5370]">
                  出席{r.total - r.absent}/{r.total}
                  {r.late > 0 && ` 遅刻${r.late}`}
                </span>
                <button type="button" onClick={() => setEditing(editing === r.date ? null : r.date)} className="text-xs font-bold text-violet-600">
                  {editing === r.date ? "閉じる" : "修正"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    if (confirm(`${formatDate(r.date)}の記録を消しますか？`)) send({ type: "deleteRecord", date: r.date }, "記録を消したよ");
                  }}
                  className="text-xs font-bold text-red-500"
                >
                  削除
                </button>
              </div>
              {editing === r.date && (
                <div className="mt-3">
                  <RecordEditor
                    initial={r}
                    saving={saving}
                    onSave={async (v) => {
                      await send({ type: "record", date: r.date, ...v }, "修正したよ");
                      setEditing(null);
                    }}
                    submitLabel="修正を保存"
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

/* ---------------- せってい ---------------- */

function SettingsFields({ value, onChange }: { value: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="space-y-3">
      <Stepper label="必要な出席率" unit="%" value={value.requiredRate} min={50} max={100} onChange={(requiredRate) => onChange({ ...value, requiredRate })} />
      <Stepper label="1日のふだんのコマ数" value={value.komaPerDay} min={1} max={12} onChange={(komaPerDay) => onChange({ ...value, komaPerDay })} />
      <Stepper label="遅刻◯回で欠席1回" unit="回" value={value.latePerAbsent} min={0} max={10} onChange={(latePerAbsent) => onChange({ ...value, latePerAbsent })} />
      <p className="-mt-2 text-right text-[11px] text-[#7a7090]">0にすると遅刻を欠席に換算しません</p>
      <label className="flex items-center justify-between gap-3 text-sm text-[#5d5370]">
        学期の総コマ数（わかれば）
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={5000}
          value={value.termTotal || ""}
          placeholder="未設定"
          onChange={(e) => onChange({ ...value, termTotal: Math.max(0, Math.min(5000, Number(e.target.value) || 0)) })}
          className="w-24 rounded-xl border border-violet-200 px-3 py-2 text-right font-bold"
        />
      </label>
      <p className="-mt-2 text-right text-[11px] text-[#7a7090]">入れると「あと何コマ休めるか」がわかります</p>
    </div>
  );
}

const input = "w-full rounded-xl border border-violet-200 px-3 py-2 font-bold";

function SettingsView({ data, saving, send, onLogout }: { data: UserData; saving: boolean; send: Send; onLogout: () => void }) {
  const [name, setName] = useState(data.name);
  const [charName, setCharName] = useState(data.charName);
  const [species, setSpecies] = useState<SpeciesId>(data.species ?? DEFAULT_SPECIES);
  const [settings, setSettings] = useState(data.settings);
  const [copied, setCopied] = useState(false);

  return (
    <>
      <Card>
        <h2 className="mb-3 font-pop">⚙️ せってい</h2>
        <div className="space-y-3">
          <label className="block text-sm text-[#5d5370]">
            あなたのニックネーム
            <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} className={`${input} mt-1`} />
          </label>
          <label className="block text-sm text-[#5d5370]">
            キャラの名前
            <input value={charName} maxLength={12} onChange={(e) => setCharName(e.target.value)} className={`${input} mt-1`} />
          </label>
          <div>
            <p className="mb-1 text-sm text-[#5d5370]">キャラの種類（育てたレベルはそのまま）</p>
            <SpeciesPicker value={species} onChange={setSpecies} />
          </div>
          <SettingsFields value={settings} onChange={setSettings} />
          <button
            type="button"
            disabled={saving}
            onClick={() => send({ type: "settings", name, charName, species, settings }, "設定を保存したよ")}
            className="w-full rounded-2xl bg-violet-600 py-3 font-bold text-white shadow-[0_4px_0_#4c1d95] transition active:translate-y-1 active:shadow-none disabled:opacity-50"
          >
            保存する
          </button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 font-pop">🔑 引き継ぎコード</h2>
        <p className="mb-2 text-xs text-[#7a7090]">スマホなど別の端末でこのコードを入れると、同じデータを開けます。他の人には教えないでね。</p>
        <code className="block break-all rounded-xl bg-violet-50 px-3 py-2 text-xs">{data.id}</code>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(data.id);
              setCopied(true);
            } catch {}
          }}
          className="mt-2 text-sm font-bold text-violet-600"
        >
          {copied ? "コピーしました！" : "コピーする"}
        </button>
      </Card>

      <button type="button" onClick={onLogout} className="w-full py-2 text-sm font-bold text-[#9a92ad]">
        この端末からログアウト
      </button>
    </>
  );
}

/* ---------------- キャラえらび ---------------- */

const EVOLUTION = [
  { stage: "egg", level: 1, label: "たまご" },
  { stage: "baby", level: 3, label: "Lv.3" },
  { stage: "kid", level: 6, label: "Lv.6" },
  { stage: "adult", level: 10, label: "Lv.10" },
] as const;

function SpeciesPicker({ value, onChange }: { value: SpeciesId; onChange: (s: SpeciesId) => void }) {
  const selected = SPECIES.find((s) => s.id === value) ?? SPECIES[0];
  return (
    <div>
      <div className="grid grid-cols-5 gap-1.5">
        {SPECIES.map((s) => {
          const on = s.id === value;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(s.id)}
              className={`rounded-2xl border-2 px-0.5 pb-1 pt-1.5 transition active:scale-95 ${on ? "border-violet-500 bg-violet-50 shadow-[0_3px_0_#8b5cf6]" : "border-violet-100 bg-white"}`}
            >
              <div className="mx-auto aspect-square w-full">
                <Character species={s.id} stage="baby" level={3} mood="happy" animate={on} />
              </div>
              <span className="block text-[10px] font-extrabold leading-tight">{s.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-2 rounded-2xl bg-violet-50 px-3 py-2">
        <p className="text-xs font-bold">
          {selected.emoji} {selected.label}：{selected.desc}
        </p>
        <div className="mt-1 flex items-end justify-between">
          {EVOLUTION.map((e, i) => (
            <div key={e.stage} className="flex items-end">
              {i > 0 && <span className="mb-5 mr-1 text-xs text-violet-400">▶</span>}
              <div className="text-center">
                <div className="h-12 w-12">
                  <Character species={value} stage={e.stage} level={e.level} mood="normal" animate={false} />
                </div>
                <span className="text-[10px] text-[#7a7090]">{e.label}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- はじめて ---------------- */

function Setup({ onDone }: { onDone: (d: UserData) => void }) {
  const [mode, setMode] = useState<"new" | "code">("new");
  const [name, setName] = useState("");
  const [charName, setCharName] = useState("もちまる");
  const [species, setSpecies] = useState<SpeciesId>(DEFAULT_SPECIES);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setBusy(true);
    setError("");
    try {
      onDone(await api({ type: "create", name, charName, species, settings }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function login() {
    setBusy(true);
    setError("");
    try {
      onDone(await fetchUser(code.trim().toLowerCase()));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <div className="mx-auto h-36 w-36">
        <Character species={species} stage="egg" level={1} mood="normal" />
      </div>
      <p className="mb-4 text-center text-sm">
        授業に出るとたまごが育つよ！
        <br />
        まずは設定をしよう
      </p>

      <div className="mb-4 flex rounded-full bg-violet-50 p-1 text-sm font-bold">
        {(
          [
            ["new", "はじめて"],
            ["code", "引き継ぎコード"],
          ] as const
        ).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setMode(k)} className={`flex-1 rounded-full py-2 transition ${mode === k ? "bg-white shadow" : "text-[#9a92ad]"}`}>
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mb-3 rounded-xl bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      {mode === "new" ? (
        <div className="space-y-3">
          <label className="block text-sm text-[#5d5370]">
            あなたのニックネーム
            <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="例：たろう" className={`${input} mt-1`} />
          </label>
          <label className="block text-sm text-[#5d5370]">
            キャラの名前
            <input value={charName} maxLength={12} onChange={(e) => setCharName(e.target.value)} className={`${input} mt-1`} />
          </label>
          <div>
            <p className="mb-1 text-sm text-[#5d5370]">育てるキャラを選んでね</p>
            <SpeciesPicker value={species} onChange={setSpecies} />
          </div>
          <SettingsFields value={settings} onChange={setSettings} />
          <button
            type="button"
            disabled={busy}
            onClick={create}
            className="w-full rounded-2xl bg-violet-600 py-3 font-bold text-white shadow-[0_4px_0_#4c1d95] transition active:translate-y-1 active:shadow-none disabled:opacity-50"
          >
            {busy ? "準備中…" : "たまごを受け取る 🥚"}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" className={`${input} text-xs`} />
          <button
            type="button"
            disabled={busy || !code.trim()}
            onClick={login}
            className="w-full rounded-2xl bg-violet-600 py-3 font-bold text-white shadow-[0_4px_0_#4c1d95] transition active:translate-y-1 active:shadow-none disabled:opacity-50"
          >
            {busy ? "読み込み中…" : "データを開く"}
          </button>
        </div>
      )}
    </Card>
  );
}
