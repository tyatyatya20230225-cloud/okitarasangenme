"use client";

import { useState } from "react";
import { SPECIES } from "@/lib/attendance/species";
import type { UserData } from "@/lib/attendance/types";
import Character from "./Character";
import { AccountFields } from "./AccountFields";
import { Card, Icon, Title, btnGhost, btnPrimary, inputCls } from "./parts";

const FEATURES = [
  { icon: "chart", title: "出席率をいつでも確認", desc: "科目ごとに「あと何回休めるか」までわかる" },
  { icon: "star", title: "出席するとキャラが育つ", desc: "毎日の出席で経験値がたまり、進化していく" },
  { icon: "bell", title: "記録わすれを通知", desc: "決まった時間に、今日の記録をお知らせ" },
] as const;

// 起動したとき、まだログインしていない人に出す画面
export default function Login({
  onDone,
  post,
  openByCode,
  onNew,
}: {
  onDone: (d: UserData) => void;
  post: (body: Record<string, unknown>) => Promise<UserData>;
  openByCode: (code: string) => Promise<UserData>;
  onNew: () => void;
}) {
  const [mode, setMode] = useState<"login" | "code">("login");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<UserData>) {
    setBusy(true);
    setError("");
    try {
      onDone(await fn());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const switchMode = (m: "login" | "code") => {
    setError("");
    setMode(m);
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10">
      {/* ロゴとアプリの紹介 */}
      <section className="app-enter text-center md:text-left">
        <div className="mx-auto h-24 w-24 md:mx-0 md:h-28 md:w-28">
          <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="login-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--neon)" />
                <stop offset="100%" stopColor="var(--violet)" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="58" fill="none" stroke="var(--neon)" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 7" className="splash-orbit" />
            <circle cx="60" cy="60" r="50" fill="none" stroke="url(#login-g)" strokeWidth="7" style={{ filter: "drop-shadow(0 0 6px rgb(34 228 255 / calc(0.6 * var(--glow))))" }} />
            <path d="M38 61 L53 76 L83 45" fill="none" stroke="var(--fg)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="mt-4 text-[11px] font-bold tracking-[0.6em] text-neon">出席管理アプリ</p>
        <h1 className="mt-1 font-tech text-5xl font-black tracking-wider md:text-6xl" aria-label="Attend+">
          <span className="bg-linear-to-r from-fg to-violet bg-clip-text text-transparent">Attend</span>
          <span className="text-neon">+</span>
        </h1>
        <p className="mt-3 text-sm font-bold md:text-base">出席率、もう先生に聞かなくていい。</p>

        <ul className="mt-6 hidden space-y-3 md:block">
          {FEATURES.map((f) => (
            <li key={f.title} className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-neon/40 bg-neon/10 text-neon">
                <Icon name={f.icon} />
              </span>
              <span>
                <span className="block text-sm font-bold">{f.title}</span>
                <span className="block text-xs text-mute">{f.desc}</span>
              </span>
            </li>
          ))}
        </ul>

        {/* 育てられるキャラ */}
        <div className="mt-5 flex justify-center gap-1 md:mt-7 md:justify-start">
          {SPECIES.map((s, i) => (
            <div key={s.id} className="h-12 w-12 animate-idle md:h-14 md:w-14" style={{ animationDelay: `${i * 0.25}s` }} title={s.name}>
              <Character species={s.id} stage="kid" level={6} mood="happy" />
            </div>
          ))}
        </div>
      </section>

      {/* ログインフォーム */}
      <Card className="app-enter [animation-delay:0.1s]">
        {mode === "login" ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => post({ type: "login", loginId: loginId.trim(), password }));
            }}
          >
            <Title>ログイン</Title>
            <AccountFields loginId={loginId} password={password} onLoginId={setLoginId} onPassword={setPassword} newPassword={false} />
            {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-sm text-hot">{error}</p>}
            <button type="submit" disabled={busy || !loginId.trim() || !password} className={btnPrimary}>
              {busy ? "ログイン中…" : "ログイン"}
            </button>
            <button type="button" onClick={() => switchMode("code")} className="block w-full text-center text-[11px] font-bold text-mute underline decoration-dotted">
              アカウントがない人：引き継ぎコードで開く
            </button>
          </form>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              run(() => openByCode(code.trim().toLowerCase()));
            }}
          >
            <Title>引き継ぎコードで開く</Title>
            <p className="-mt-2 text-xs text-mute">「設定 → 引き継ぎコード」に表示されている36文字のコードを入れてください。</p>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" autoCapitalize="none" autoCorrect="off" spellCheck={false} className={`${inputCls} font-mono text-xs`} />
            {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-sm text-hot">{error}</p>}
            <button type="submit" disabled={busy || !code.trim()} className={btnPrimary}>
              {busy ? "読み込み中…" : "データを開く"}
            </button>
            <button type="button" onClick={() => switchMode("login")} className="block w-full text-center text-xs font-bold text-mute">
              ‹ IDとパスワードでログイン
            </button>
          </form>
        )}

        <div className="my-5 flex items-center gap-3 text-[11px] font-bold text-mute">
          <span className="h-px flex-1 bg-line" />
          はじめての人
          <span className="h-px flex-1 bg-line" />
        </div>
        <button type="button" onClick={onNew} className={`${btnGhost} w-full border-neon/50 py-3 text-neon`}>
          新しくはじめる
        </button>
      </Card>
    </div>
  );
}
