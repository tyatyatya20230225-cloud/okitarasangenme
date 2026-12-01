"use client";

import { useEffect, useState } from "react";
import { STAGE_LABEL, levelInfo, settingsOf, stageOf, summarize } from "@/lib/attendance/calc";
import { emptyTimetable, type UserData } from "@/lib/attendance/types";
import Home, { type Tab } from "./Home";
import Log from "./Log";
import SettingsView from "./SettingsView";
import Setup from "./Setup";
import Subjects from "./Subjects";
import TimetableEditor, { type TimetableValue } from "./TimetableEditor";
import { Card, Icon, Title, btnPrimary, type Send } from "./parts";
import { ThemeButton } from "./theme";

const KEY = "shusseki-user-id";

type Status = "loading" | "setup" | "ready";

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

// サーバーの返事を読む。JSON 以外（エラーページや空の返事）でもわかりやすいメッセージにする
async function readJson(res: Response, fallback: string): Promise<UserData> {
  let json: { error?: string } & Partial<UserData>;
  try {
    json = await res.json();
  } catch {
    throw new Error(`サーバーでエラーが発生しました（${res.status}）。時間をおいてもう一度試してください。`);
  }
  if (!res.ok) throw new Error(json.error ?? `${fallback}（${res.status}）`);
  return json as UserData;
}

async function api(body: Record<string, unknown>): Promise<UserData> {
  let res: Response;
  try {
    res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("通信できませんでした。電波の良いところでもう一度試してください。");
  }
  return readJson(res, "保存に失敗しました");
}

async function fetchUser(id: string): Promise<UserData> {
  let res: Response;
  try {
    res = await fetch(`/api/attendance?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  } catch {
    throw new Error("通信できませんでした。電波の良いところでもう一度試してください。");
  }
  return readJson(res, "読み込みに失敗しました");
}

const TABS: { key: Tab; icon: Parameters<typeof Icon>[0]["name"]; label: string }[] = [
  { key: "home", icon: "home", label: "HOME" },
  { key: "subjects", icon: "chart", label: "科目" },
  { key: "timetable", icon: "grid", label: "時間割" },
  { key: "log", icon: "log", label: "記録" },
  { key: "settings", icon: "gear", label: "設定" },
];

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

  const send: Send = async (body, message) => {
    if (!data) return false;
    setSaving(true);
    setError("");
    try {
      const before = levelInfo(summarize(data).xp).level;
      const next = await api({ ...body, id: data.id });
      const after = levelInfo(summarize(next).xp).level;
      setData(next);
      if (after > before) {
        const evolved = stageOf(after) !== stageOf(before);
        setToast(evolved ? `EVOLUTION!! ${next.charName}が「${STAGE_LABEL[stageOf(after)]}」に進化した` : `LEVEL UP!! LV.${after}`);
      } else if (message) {
        setToast(message);
      }
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  function go(t: Tab) {
    setTab(t);
    window.scrollTo({ top: 0 });
  }

  function onReady(d: UserData) {
    writeId(d.id);
    setData(d);
    setStatus("ready");
    setTab("home");
  }

  return (
    <div className="hud-bg relative flex flex-1 flex-col items-center px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(3rem+env(safe-area-inset-top))] font-body text-fg">
      <div className="absolute right-4 top-[calc(0.75rem+env(safe-area-inset-top))]">
        <ThemeButton />
      </div>
      <header className="mb-6 text-center">
        <p className="text-[11px] font-bold tracking-[0.4em] text-neon">出席 × 育成</p>
        <h1 className="mt-1 font-tech text-4xl font-black tracking-wider drop-shadow-[0_0_18px_rgba(34,228,255,0.35)]" aria-label="Attend+">
          <span className="bg-linear-to-r from-fg to-violet bg-clip-text text-transparent">Attend</span>
          <span className="text-neon">+</span>
        </h1>
      </header>

      <main className="w-full max-w-md space-y-4">
        {status === "loading" && <p className="py-20 text-center font-tech text-sm tracking-[0.3em] text-mute">LOADING…</p>}
        {status === "setup" && <Setup onDone={onReady} create={api} login={fetchUser} />}
        {status === "ready" && data && (
          <>
            {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-4 py-3 text-sm text-hot">{error}</p>}
            {tab === "home" && <Home data={data} saving={saving} send={send} go={go} />}
            {tab === "subjects" && <Subjects data={data} go={go} />}
            {tab === "timetable" && <TimetableTab key={JSON.stringify(data.timetable)} data={data} saving={saving} send={send} />}
            {tab === "log" && <Log data={data} saving={saving} send={send} />}
            {tab === "settings" && (
              <SettingsView
                key={JSON.stringify([data.name, data.charName, data.species, data.settings])}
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
        <div className="fixed left-1/2 top-[calc(1.25rem+env(safe-area-inset-top))] z-50 -translate-x-1/2 animate-toast whitespace-nowrap rounded-lg border border-neon bg-ink/95 px-5 py-3 text-sm font-bold text-neon shadow-[0_0_24px_rgba(34,228,255,0.45)]">
          {toast}
        </div>
      )}

      {status === "ready" && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <div className="mx-auto flex max-w-md">
            {TABS.map(({ key, icon, label }) => {
              const on = tab === key;
              return (
                <button key={key} type="button" onClick={() => go(key)} className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold transition ${on ? "text-neon" : "text-mute"}`}>
                  {on && <span className="absolute top-0 h-0.5 w-8 rounded-b bg-neon shadow-[0_0_10px_rgba(34,228,255,0.9)]" />}
                  <Icon name={icon} />
                  {label}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

function TimetableTab({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const periods = settingsOf(data).periodsPerDay;
  const [tt, setTt] = useState<TimetableValue>(() => {
    const base = emptyTimetable(periods);
    const timetable = base.map((row, d) => row.map((_, i) => data.timetable?.[d]?.[i] ?? ""));
    return { timetable, periods };
  });

  return (
    <>
      <Card>
        <Title en="TIMETABLE">時間割</Title>
        <p className="-mt-2 mb-4 text-xs text-mute">同じ科目は同じ名前で入れると、科目別の出席率にまとめて集計されます。</p>
        <TimetableEditor value={tt} onChange={setTt} />
      </Card>
      <button type="button" disabled={saving} onClick={() => send({ type: "timetable", timetable: tt.timetable, periodsPerDay: tt.periods }, "時間割を保存しました")} className={btnPrimary}>
        {saving ? "SAVING…" : "時間割を保存"}
      </button>
      <p className="text-center text-[11px] text-mute">※ すでに記録したコマの科目名は変わりません</p>
    </>
  );
}
