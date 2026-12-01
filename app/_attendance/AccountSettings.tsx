"use client";

import { useState } from "react";
import type { UserData } from "@/lib/attendance/types";
import { AccountFields, accountError } from "./AccountFields";
import { Card, Title, btnGhost, btnPrimary, inputCls, type Send } from "./parts";

// アカウントの登録・変更
export default function AccountSettings({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const current = data.auth?.loginId;
  const [open, setOpen] = useState(false);
  const [loginId, setLoginId] = useState(current ?? "");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    const err = accountError(loginId.trim(), password);
    if (err) return setError(err);
    setError("");
    const ok = await send(
      { type: "account", loginId: loginId.trim(), password, ...(current ? { currentPassword } : {}) },
      current ? "アカウントを変更しました" : "アカウントを作りました。ほかの端末からログインできます",
    );
    if (ok) {
      setPassword("");
      setCurrentPassword("");
      setOpen(false);
    }
  }

  return (
    <Card accent="bg-neon">
      <Title>アカウント</Title>
      {current && !open ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg border border-line bg-ink/60 px-3 py-2">
            <span className="text-xs text-mute">ID</span>
            <span className="font-mono text-sm font-bold text-neon">{current}</span>
          </div>
          <p className="text-[11px] text-mute">スマホやPCで「IDとパスワードでログイン」を選ぶと、同じデータを使えます。</p>
          <button type="button" onClick={() => setOpen(true)} className={`${btnGhost} w-full`}>
            IDやパスワードを変更する
          </button>
        </div>
      ) : !current && !open ? (
        <div className="space-y-3">
          <p className="text-sm">
            アカウントを作ると、<span className="font-bold">スマホとPCなど別の端末から同じデータ</span>を使えます。
          </p>
          <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
            アカウントを作る
          </button>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {current && (
            <label className="block text-sm text-mute">
              今のパスワード
              <input type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={`${inputCls} mt-1`} />
            </label>
          )}
          <AccountFields loginId={loginId} password={password} onLoginId={setLoginId} onPassword={setPassword} passwordLabel={current ? "新しいパスワード" : "パスワード"} />
          {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-xs text-hot">{error}</p>}
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setError("");
              }}
              className={btnGhost}
            >
              やめる
            </button>
            <button type="submit" disabled={saving || !loginId || !password || (!!current && !currentPassword)} className={btnPrimary}>
              {saving ? "保存中…" : current ? "変更する" : "アカウントを作る"}
            </button>
          </div>
        </form>
      )}
    </Card>
  );
}
