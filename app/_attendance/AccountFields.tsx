"use client";

import { useState } from "react";
import { inputCls } from "./parts";

export const LOGIN_ID_PATTERN = /^[a-z0-9_.-]{3,20}$/;
export const PASSWORD_MIN = 6;

// ID とパスワードの入力欄（ログイン・登録・変更で共通）
export function AccountFields({
  loginId,
  password,
  onLoginId,
  onPassword,
  newPassword = true,
  passwordLabel = "パスワード",
}: {
  loginId: string;
  password: string;
  onLoginId: (v: string) => void;
  onPassword: (v: string) => void;
  newPassword?: boolean;
  passwordLabel?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-3">
      <label className="block text-sm text-mute">
        ID
        <input
          value={loginId}
          maxLength={20}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="username"
          inputMode="email"
          placeholder="例：taro_2026"
          onChange={(e) => onLoginId(e.target.value.toLowerCase().replace(/\s/g, ""))}
          className={`${inputCls} mt-1 font-mono`}
        />
        {newPassword && <span className="mt-1 block text-[10px]">半角の英小文字・数字・記号（_ . -）で3〜20文字</span>}
      </label>
      <label className="block text-sm text-mute">
        {passwordLabel}
        <div className="relative mt-1">
          <input
            type={show ? "text" : "password"}
            value={password}
            maxLength={100}
            autoComplete={newPassword ? "new-password" : "current-password"}
            onChange={(e) => onPassword(e.target.value)}
            className={`${inputCls} pr-16`}
          />
          <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-2 my-auto h-7 rounded px-2 text-[11px] font-bold text-mute">
            {show ? "かくす" : "表示"}
          </button>
        </div>
        {newPassword && <span className="mt-1 block text-[10px]">{PASSWORD_MIN}文字以上。ほかのサービスと同じものは避けてください</span>}
      </label>
    </div>
  );
}

// 入力のチェック（サーバーと同じルール）
export function accountError(loginId: string, password: string): string | null {
  if (!LOGIN_ID_PATTERN.test(loginId)) return "IDは半角の英小文字・数字・記号（_ . -）で3〜20文字にしてください";
  if (password.length < PASSWORD_MIN) return `パスワードは${PASSWORD_MIN}文字以上にしてください`;
  return null;
}
