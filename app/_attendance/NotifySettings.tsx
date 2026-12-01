"use client";

import { useEffect, useState } from "react";
import { DEFAULT_NOTIFY_TIME, type UserData } from "@/lib/attendance/types";
import { Card, Title, btnGhost, type Send } from "./parts";

// 6:00〜23:45 を15分きざみで
const TIMES = Array.from({ length: (24 - 6) * 4 }, (_, i) => {
  const m = 6 * 60 + i * 15;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

type Support = "checking" | "ok" | "ios-browser" | "unsupported";

function detectSupport(): Support {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (ios && !standalone) return "ios-browser";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "unsupported";
  return "ok";
}

function toKey(base64: string): Uint8Array<ArrayBuffer> {
  const pad = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js");
  } catch {
    return null;
  }
}

export default function NotifySettings({ data, saving, send }: { data: UserData; saving: boolean; send: Send }) {
  const [support, setSupport] = useState<Support>("checking");
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const time = data.notify?.time ?? DEFAULT_NOTIFY_TIME;

  useEffect(() => {
    (async () => {
      await Promise.resolve();
      const s = detectSupport();
      setSupport(s);
      if (s !== "ok") return;
      const reg = await registerServiceWorker();
      const sub = await reg?.pushManager.getSubscription();
      setEndpoint(sub?.endpoint ?? null);
    })();
  }, []);

  // この端末がオンになっているか
  const on = !!endpoint && !!data.notify?.enabled && data.notify.subs.some((s) => s.endpoint === endpoint);

  async function turnOn() {
    setBusy(true);
    setError("");
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") throw new Error("通知が許可されませんでした。端末の設定で Attend+ の通知を許可してください。");
      const info = (await (await fetch("/api/notify")).json()) as { ready: boolean; publicKey: string };
      if (!info.ready) throw new Error("通知の準備がまだできていません。時間をおいて試してください。");
      const reg = (await registerServiceWorker()) ?? (await navigator.serviceWorker.ready);
      await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(info.publicKey) });
      const ok = await send({ type: "notify", enabled: true, time, subscription: sub.toJSON() }, `毎日${time}に通知します`);
      if (ok) setEndpoint(sub.endpoint);
    } catch (e) {
      setError((e as Error).message || "通知をオンにできませんでした");
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    setError("");
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      const others = (data.notify?.subs ?? []).filter((s) => s.endpoint !== sub?.endpoint).length;
      await send({ type: "notify", enabled: others > 0, removeEndpoint: sub?.endpoint ?? endpoint }, "この端末の通知をオフにしました");
      await sub?.unsubscribe();
      setEndpoint(null);
    } finally {
      setBusy(false);
    }
  }

  const disabled = busy || saving;

  return (
    <Card>
      <Title>通知</Title>
      {support === "checking" ? (
        <p className="text-sm text-mute">確認中…</p>
      ) : support === "ios-browser" ? (
        <div className="space-y-2 text-sm">
          <p>iPhone で通知を受け取るには、ホーム画面に追加した Attend+ から開いてください。</p>
          <ol className="list-decimal space-y-1 pl-5 text-xs text-mute">
            <li>Safari の共有ボタン（□↑）をタップ</li>
            <li>「ホーム画面に追加」を選ぶ</li>
            <li>ホーム画面の Attend+ を開き、ここで通知をオンにする</li>
          </ol>
          <p className="text-[11px] text-mute">※ iOS 16.4 以降が必要です</p>
        </div>
      ) : support === "unsupported" ? (
        <p className="text-sm text-mute">このブラウザは通知に対応していません。</p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold">毎日の出席チェック</p>
              <p className="text-[11px] text-mute">未記録なら「記録して」、記録済みなら「おつかれさま」が届きます</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label="通知"
              disabled={disabled}
              onClick={on ? turnOff : turnOn}
              className={`relative h-7 w-12 shrink-0 rounded-full border transition disabled:opacity-60 ${on ? "border-neon bg-neon" : "border-line bg-ink/60"}`}
            >
              <span className={`absolute top-0.5 h-5.5 w-5.5 rounded-full bg-fg shadow transition-all ${on ? "left-[calc(100%-1.5rem)] bg-ink" : "left-0.5"}`} />
            </button>
          </div>
          <label className="flex items-center justify-between gap-3">
            <span className="text-sm text-mute">通知する時刻</span>
            <select
              value={time}
              disabled={disabled}
              onChange={(e) => send({ type: "notify", time: e.target.value }, `通知の時刻を${e.target.value}にしました`)}
              className="rounded-lg border border-line bg-ink/60 px-3 py-2 font-tech text-sm font-bold disabled:opacity-60"
            >
              {TIMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <p className="-mt-1 text-[11px] text-mute">授業がない日（土日・祝日・長期休みなど）は届きません。数分遅れることがあります。</p>
          {on && (
            <button type="button" disabled={disabled} onClick={() => send({ type: "testNotify" }, "テスト通知を送りました")} className={`${btnGhost} w-full`}>
              テスト通知を送る
            </button>
          )}
          {error && <p className="rounded-lg border border-hot/60 bg-hot/10 px-3 py-2 text-xs text-hot">{error}</p>}
        </div>
      )}
    </Card>
  );
}
