"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Splash from "./Splash";
import { STAGE_LABEL, levelInfo, settingsOf, stageOf, summarize } from "@/lib/attendance/calc";
import { emptyTimetable, type UserData } from "@/lib/attendance/types";
import Home, { type Tab } from "./Home";
import Log from "./Log";
import SettingsView from "./SettingsView";
import Setup from "./Setup";
import Login from "./Login";
import Subjects from "./Subjects";
import TimetableEditor, { type TimetableValue } from "./TimetableEditor";
import PresetPicker from "./PresetPicker";
import { presetTimetable } from "@/lib/attendance/presets";
import { Card, Icon, Title, btnPrimary, type Send } from "./parts";
import { ThemeButton } from "./theme";

const KEY = "shusseki-user-id";

type Status = "loading" | "login" | "setup" | "ready";

function greeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return "おはよう";
  if (h >= 11 && h < 18) return "こんにちは";
  return "こんばんは";
}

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
  { key: "home", icon: "home", label: "ホーム" },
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
  const [splash, setSplash] = useState(true);
  const dataRef = useRef<UserData | null>(null);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  // 起動演出が終わったら、ログイン済みの人にあいさつする
  const onSplashDone = useCallback(() => {
    setSplash(false);
    const d = dataRef.current;
    if (d) setToast(`${greeting()}、${d.name}さん！`);
  }, []);

  useEffect(() => {
    (async () => {
      await Promise.resolve();
      const id = readId();
      if (!id) return setStatus("login");
      try {
        setData(await fetchUser(id));
        setStatus("ready");
      } catch {
        writeId(null);
        setStatus("login");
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
        setToast(evolved ? `${next.charName}が「${STAGE_LABEL[stageOf(after)]}」に成長しました！` : `レベルアップ！ Lv.${after}`);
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
    <>
    {splash && <Splash ready={status !== "loading"} onDone={onSplashDone} />}
    <div className="hud-bg relative flex flex-1 flex-col items-center px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[calc(3rem+env(safe-area-inset-top))] font-body md:px-8 md:pb-12 text-fg" style={splash ? { visibility: "hidden" } : undefined}>
      <div className="absolute right-4 top-[calc(0.75rem+env(safe-area-inset-top))]">
        <ThemeButton />
      </div>
      <header className={`mb-6 text-center ${splash ? "" : "app-enter"} ${status === "login" ? "hidden" : ""}`}>
        <p className="text-[11px] font-bold tracking-[0.4em] text-neon">出席 × 育成</p>
        <h1 className="mt-1 font-tech text-4xl font-black tracking-wider drop-shadow-[0_0_10px_rgba(34,228,255,0.2)]" aria-label="Attend+">
          <span className="bg-linear-to-r from-fg to-violet bg-clip-text text-transparent">Attend</span>
          <span className="text-neon">+</span>
        </h1>
      </header>

      {status === "ready" && (
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:static md:z-auto md:mb-6 md:w-full md:max-w-3xl md:rounded-2xl md:border md:bg-panel/80 md:pb-0 lg:max-w-6xl">
          <div className="mx-auto flex max-w-md md:max-w-none md:gap-1 md:p-1.5">
            {TABS.map(({ key, icon, label }) => {
              const on = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => go(key)}
                  className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-bold transition md:flex-row md:justify-center md:gap-2 md:rounded-xl md:text-sm ${on ? "text-neon md:bg-neon/10" : "text-mute md:hover:text-fg"}`}
                >
                  {on && <span className="absolute top-0 h-0.5 w-8 rounded-b bg-neon md:hidden" />}
                  <Icon name={icon} />
                  {label}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <main className={`w-full space-y-4 ${splash ? "" : "app-enter"} ${status === "ready" ? "max-w-md md:max-w-3xl lg:max-w-6xl" : status === "login" ? "max-w-md md:my-auto md:max-w-4xl" : "max-w-md md:max-w-xl"}`}>
        {status === "loading" && <p className="py-20 text-center text-sm text-mute">読み込み中…</p>}
        {status === "login" && <Login onDone={(d) => { onReady(d); setToast(`おかえりなさい、${d.name}さん！`); }} post={api} openByCode={fetchUser} onNew={() => setStatus("setup")} />}
        {status === "setup" && <Setup onDone={onReady} create={api} onBack={() => setStatus("login")} />}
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
                  setStatus("login");
                }}
              />
            )}
          </>
        )}
      </main>

      {toast && (
        <div className="fixed left-1/2 top-[calc(1.25rem+env(safe-area-inset-top))] z-50 -translate-x-1/2 animate-toast whitespace-nowrap rounded-lg border border-neon bg-ink/95 px-5 py-3 text-sm font-bold text-neon shadow-[0_6px_20px_rgba(0,0,0,0.25)]">
          {toast}
        </div>
      )}

    </div>
    </>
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
        <Title>時間割</Title>
        <p className="-mt-2 mb-4 text-xs text-mute">同じ科目は同じ名前で入れると、科目別の出席率にまとめて集計されます。</p>
        <div className="mb-5">
          <PresetPicker
            onPick={(p) => {
              const filled = tt.timetable.flat().some((s) => s.trim());
              if (filled && !confirm(`今の時間割を「${p.label}」の時間割に置きかえますか？\n（「時間割を保存」を押すまでは確定しません）`)) return;
              setTt({ timetable: presetTimetable(p), periods: p.periods });
            }}
          />
        </div>
        <TimetableEditor value={tt} onChange={setTt} />
      </Card>
      <div className="md:flex md:items-center md:justify-end md:gap-4">
        <p className="mb-3 text-center text-[11px] text-mute md:order-first md:mb-0">※ すでに記録したコマの科目名は変わりません</p>
        <button type="button" disabled={saving} onClick={() => send({ type: "timetable", timetable: tt.timetable, periodsPerDay: tt.periods }, "時間割を保存しました")} className={`${btnPrimary} md:w-64`}>
          {saving ? "保存中…" : "時間割を保存"}
        </button>
      </div>
    </>
  );
}
