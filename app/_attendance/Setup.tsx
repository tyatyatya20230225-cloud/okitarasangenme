"use client";

import { useState } from "react";
import { DEFAULT_SPECIES, speciesInfo, type SpeciesId } from "@/lib/attendance/species";
import { DEFAULT_SETTINGS, emptyTimetable, type Settings, type UserData } from "@/lib/attendance/types";
import Character from "./Character";
import SpeciesPicker from "./SpeciesPicker";
import TimetableEditor, { type TimetableValue } from "./TimetableEditor";
import PresetPicker from "./PresetPicker";
import { presetTimetable } from "@/lib/attendance/presets";
import { RuleFields } from "./SettingsView";
import { AccountFields, accountError } from "./AccountFields";
import { Card, Title, btnGhost, btnPrimary, inputCls } from "./parts";

const STEPS = ["キャラ", "時間割", "ルール"] as const;

export default function Setup({
  onDone,
  create,
  login,
}: {
  onDone: (d: UserData) => void;
  create: (body: Record<string, unknown>) => Promise<UserData>;
  login: (code: string) => Promise<UserData>;
}) {
  const [mode, setModeRaw] = useState<"new" | "code" | "login">("new");
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [makeAccount, setMakeAccount] = useState(true);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [charName, setCharName] = useState<string>(speciesInfo(DEFAULT_SPECIES).name);
  const [species, setSpeciesRaw] = useState<SpeciesId>(DEFAULT_SPECIES);
  // キャラ名を変えていなければ、選んだキャラの名前に合わせる
  const setSpecies = (s: SpeciesId) => {
    if (charName === speciesInfo(species).name) setCharName(speciesInfo(s).name);
    setSpeciesRaw(s);
  };
  const [tt, setTt] = useState<TimetableValue>({ timetable: emptyTimetable(DEFAULT_SETTINGS.periodsPerDay), periods: DEFAULT_SETTINGS.periodsPerDay });
  const [presetId, setPresetId] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const setMode = (m: "new" | "code" | "login") => {
    setError("");
    setModeRaw(m);
  };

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

  const filled = tt.timetable.flat().filter((s) => s.trim()).length;

  return (
    <Card>
      {/* ステップ表示 */}
      {mode === "new" && (
        <div className="mb-5 flex items-center gap-1.5">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1 rounded-full ${i <= step ? "bg-neon shadow-[0_0_8px_rgba(34,228,255,0.7)]" : "bg-line"}`} />
              <p className={`mt-1 text-[10px] font-bold ${i === step ? "text-neon" : "text-mute"}`}>
                {i + 1}. {s}
              </p>
            </div>
          ))}
        </div>
      )}

      {error && !(mode === "new" && step === 2) && <p className="mb-3 rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-sm text-hot">{error}</p>}

      {mode === "login" ? (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => create({ type: "login", loginId: loginId.trim(), password }));
          }}
        >
          <Title>ログイン</Title>
          <AccountFields loginId={loginId} password={password} onLoginId={setLoginId} onPassword={setPassword} newPassword={false} />
          <button type="submit" disabled={busy || !loginId.trim() || !password} className={btnPrimary}>
            {busy ? "ログイン中…" : "ログイン"}
          </button>
          <div className="flex justify-between text-xs font-bold text-mute">
            <button type="button" onClick={() => setMode("new")}>
              ‹ 新しくはじめる
            </button>
            <button type="button" onClick={() => setMode("code")}>
              引き継ぎコードで開く
            </button>
          </div>
        </form>
      ) : mode === "code" ? (
        <div className="space-y-3">
          <Title>引き継ぎコードでログイン</Title>
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" className={`${inputCls} font-mono text-xs`} />
          <button type="button" disabled={busy || !code.trim()} onClick={() => run(() => login(code.trim().toLowerCase()))} className={btnPrimary}>
            {busy ? "読み込み中…" : "データを開く"}
          </button>
          <button type="button" onClick={() => setMode("new")} className="w-full text-xs font-bold text-mute">
            ‹ 新しくはじめる
          </button>
        </div>
      ) : step === 0 ? (
        <div className="space-y-4">
          <Title>キャラを選ぼう</Title>
          <div className="mx-auto h-36 w-36">
            <Character species={species} stage="egg" level={1} mood="normal" />
          </div>
          <SpeciesPicker value={species} onChange={setSpecies} />
          <label className="block text-sm text-mute">
            キャラの名前
            <input value={charName} maxLength={12} onChange={(e) => setCharName(e.target.value)} className={`${inputCls} mt-1`} />
          </label>
          <label className="block text-sm text-mute">
            あなたのニックネーム
            <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} placeholder="例：たろう" className={`${inputCls} mt-1`} />
          </label>
          <button type="button" onClick={() => setStep(1)} className={btnPrimary}>
            次へ：時間割の入力
          </button>
          <div className="rounded-xl border border-line bg-ink/40 p-3 text-center">
            <p className="mb-2 text-xs text-mute">ほかの端末ですでに使っている人</p>
            <button type="button" onClick={() => setMode("login")} className={`${btnGhost} w-full`}>
              IDとパスワードでログイン
            </button>
            <button type="button" onClick={() => setMode("code")} className="mt-2 text-[11px] font-bold text-mute underline decoration-dotted">
              引き継ぎコードで開く
            </button>
          </div>
        </div>
      ) : step === 1 ? (
        <div className="space-y-4">
          <Title right={<span className="text-xs text-mute">{filled}コマ入力済み</span>}>
            時間割を入力
          </Title>
          <PresetPicker
            selected={presetId}
            onPick={(p) => {
              setPresetId(p.id);
              setTt({ timetable: presetTimetable(p), periods: p.periods });
            }}
          />
          <div className="flex items-center gap-2 text-[11px] font-bold text-mute">
            <span className="h-px flex-1 bg-line" />
            {presetId ? "下で内容を確認・修正できます" : "または自分で入力する"}
            <span className="h-px flex-1 bg-line" />
          </div>
          <p className="-mt-2 text-xs text-mute">曜日を切りかえて、各時限の科目名を入れてください。同じ科目は同じ名前で入れると、科目別に集計されます。</p>
          <TimetableEditor value={tt} onChange={setTt} />
          {filled > 0 && (
            <button
              type="button"
              onClick={() => {
                setPresetId(null);
                setTt({ timetable: emptyTimetable(DEFAULT_SETTINGS.periodsPerDay), periods: DEFAULT_SETTINGS.periodsPerDay });
              }}
              className="text-xs font-bold text-mute underline decoration-dotted"
            >
              白紙に戻して自分で入力する
            </button>
          )}
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" onClick={() => setStep(0)} className={btnGhost}>
              戻る
            </button>
            <button type="button" onClick={() => setStep(2)} className={btnPrimary}>
              {filled ? "次へ：ルール設定" : "あとで入力する"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <Title>出席のルール</Title>
          <p className="-mt-2 text-xs text-mute">学校のルールに合わせてください。あとから「設定」で変更できます。</p>
          <RuleFields value={settings} onChange={setSettings} />
          <div className="rounded-xl border border-line bg-ink/40 p-3">
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={makeAccount} onChange={(e) => setMakeAccount(e.target.checked)} className="h-4 w-4 accent-[var(--neon)]" />
              アカウントを作る（おすすめ）
            </label>
            <p className="mt-1 text-[11px] text-mute">IDとパスワードで、スマホとPCなど別の端末からも同じデータを使えます。あとで「設定」からも作れます。</p>
            {makeAccount && (
              <div className="mt-3">
                <AccountFields loginId={loginId} password={password} onLoginId={setLoginId} onPassword={setPassword} />
              </div>
            )}
          </div>
          {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-sm text-hot">{error}</p>}
          <div className="grid grid-cols-[auto_1fr] gap-2">
            <button type="button" onClick={() => setStep(1)} className={btnGhost}>
              戻る
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                const withAccount = makeAccount && (loginId || password);
                const err = withAccount ? accountError(loginId.trim(), password) : null;
                if (err) return setError(err);
                run(() =>
                  create({
                    type: "create",
                    name,
                    charName,
                    species,
                    timetable: tt.timetable,
                    settings: { ...settings, periodsPerDay: tt.periods },
                    ...(withAccount ? { loginId: loginId.trim(), password } : {}),
                  }),
                );
              }}
              className={btnPrimary}
            >
              {busy ? "準備中…" : "スタート"}
            </button>
          </div>
        </div>
      )}
    </Card>
  );
}
