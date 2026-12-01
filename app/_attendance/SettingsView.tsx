"use client";

import { useState } from "react";
import { settingsOf } from "@/lib/attendance/calc";
import { normalizeSpecies, type SpeciesId } from "@/lib/attendance/species";
import type { Settings, UserData } from "@/lib/attendance/types";
import SpeciesPicker from "./SpeciesPicker";
import NotifySettings from "./NotifySettings";
import AccountSettings from "./AccountSettings";
import { CALENDARS } from "@/lib/attendance/calendar";
import { ThemeSelector } from "./theme";
import { Card, Stepper, Title, btnGhost, btnPrimary, inputCls, type Send } from "./parts";

export function RuleFields({ value, onChange }: { value: Settings; onChange: (s: Settings) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <p className="mb-1.5 text-sm text-mute">年間スケジュール</p>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-ink/60 p-1">
          {CALENDARS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={value.calendar === c.id}
              onClick={() => onChange({ ...value, calendar: c.id })}
              className={`rounded-md px-1 py-1.5 text-xs font-bold transition ${value.calendar === c.id ? "bg-neon text-ink" : "text-mute"}`}
            >
              {c.label.replace("R8 情報系 ", "")}
            </button>
          ))}
        </div>
        <p className="mt-1 text-right text-[10px] text-mute">
          {value.calendar === "none" ? "祝日や長期休みでも時間割を表示します" : "R8 情報系の年間予定に合わせ、祝日・長期休み・試験の日は時間割を出しません"}
        </p>
      </div>
      <Stepper label="必要な出席率" unit="%" value={value.requiredRate} min={50} max={100} onChange={(requiredRate) => onChange({ ...value, requiredRate })} />
      <Stepper label="遅刻◯回で欠席1回" unit="回" value={value.latePerAbsent} min={0} max={10} onChange={(latePerAbsent) => onChange({ ...value, latePerAbsent })} />
      <p className="-mt-2 text-right text-[10px] text-mute">0 = 遅刻を欠席に換算しない</p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-mute">公欠の扱い</span>
        <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-ink/60 p-1">
          {(
            [
              ["present", "出席扱い"],
              ["exclude", "計算に入れない"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={value.officialAs === k}
              onClick={() => onChange({ ...value, officialAs: k })}
              className={`rounded-md px-2.5 py-1.5 text-xs font-bold transition ${value.officialAs === k ? "bg-neon text-ink" : "text-mute"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <p className="-mt-2 text-right text-[10px] text-mute">どちらでも公欠は欠席になりません。学校のルールに合わせてください</p>
      <Stepper label="学期の授業週数" unit="週" value={value.termWeeks} min={0} max={40} onChange={(termWeeks) => onChange({ ...value, termWeeks })} />
      <p className="-mt-2 text-right text-[10px] text-mute">「あと何コマ休めるか」の計算に使います（0 = 計算しない）</p>
      <Stepper label="臨時授業の標準コマ数" value={value.komaPerDay} min={1} max={12} onChange={(komaPerDay) => onChange({ ...value, komaPerDay })} />
    </div>
  );
}

export default function SettingsView({ data, saving, send, onLogout }: { data: UserData; saving: boolean; send: Send; onLogout: () => void }) {
  const [name, setName] = useState(data.name);
  const [charName, setCharName] = useState(data.charName);
  const [species, setSpecies] = useState<SpeciesId>(normalizeSpecies(data.species));
  const [settings, setSettings] = useState(settingsOf(data));
  const [copied, setCopied] = useState(false);

  return (
    <div className="grid gap-4 md:grid-cols-2 md:items-start">
      <div className="space-y-4">
      <AccountSettings data={data} saving={saving} send={send} />

      <Card>
        <Title>プロフィール</Title>
        <div className="space-y-3">
          <label className="block text-sm text-mute">
            ニックネーム
            <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-sm text-mute">
            キャラの名前
            <input value={charName} maxLength={12} onChange={(e) => setCharName(e.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <div>
            <p className="mb-1 text-sm text-mute">キャラの種類（レベルはそのまま）</p>
            <SpeciesPicker value={species} onChange={setSpecies} />
          </div>
        </div>
      </Card>
      </div>

      <div className="space-y-4">

      <NotifySettings data={data} saving={saving} send={send} />

      <Card>
        <Title>表示モード</Title>
        <ThemeSelector />
        <p className="mt-2 text-[11px] text-mute">「自動」はスマホやPCの設定（ライト／ダーク）に合わせます。この端末だけに保存されます。</p>
      </Card>

      <Card>
        <Title>出席のルール</Title>
        <RuleFields value={settings} onChange={setSettings} />
      </Card>

      <button type="button" disabled={saving} onClick={() => send({ type: "settings", name, charName, species, settings }, "設定を保存しました")} className={btnPrimary}>
        {saving ? "保存中…" : "設定を保存"}
      </button>

      <Card accent="bg-violet">
        <Title>引き継ぎコード</Title>
        <p className="mb-2 text-xs text-mute">{data.auth ? "アカウントでログインできない時の予備です。" : ""}別の端末でこのコードを入力すると、同じデータを開けます。他の人には教えないこと。</p>
        <code className="block break-all rounded-lg border border-line bg-ink/70 px-3 py-2 font-mono text-xs text-neon">{data.id}</code>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(data.id);
              setCopied(true);
            } catch {}
          }}
          className={`${btnGhost} mt-2`}
        >
          {copied ? "コピーしました" : "コピー"}
        </button>
      </Card>

      <button
        type="button"
        onClick={() => {
          const msg = data.auth
            ? `ログアウトします。もう一度使うときは、ID「${data.auth.loginId}」とパスワードでログインしてください。`
            : "アカウントを作っていないため、ログアウトすると引き継ぎコードがないとデータに戻れません。ログアウトしますか？";
          if (confirm(msg)) onLogout();
        }}
        className="w-full py-2 text-xs font-bold text-mute"
      >
        この端末からログアウト
      </button>
      </div>
    </div>
  );
}
