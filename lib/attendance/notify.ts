// サーバー専用：プッシュ通知の送信
import webpush from "web-push";
import { dayProgress } from "./calc";
import type { PushSub, UserData } from "./types";

const PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY ?? "";
const PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY ?? "";
export const pushReady = Boolean(PUBLIC_KEY && PRIVATE_KEY);
export const vapidPublicKey = PUBLIC_KEY;

if (pushReady) webpush.setVapidDetails("https://okitarasangenme.vercel.app", PUBLIC_KEY, PRIVATE_KEY);

export type Message = { title: string; body: string };

// 日本時間の「今日」と「今の時刻」
export function nowJst(now = new Date()): { date: string; time: string } {
  const j = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${j.getUTCFullYear()}-${p(j.getUTCMonth() + 1)}-${p(j.getUTCDate())}`,
    time: `${p(j.getUTCHours())}:${p(j.getUTCMinutes())}`,
  };
}

// その日の通知の文面。授業がない日は null（送らない）
export function dailyMessage(data: UserData, date: string): Message | null {
  const d = dayProgress(data, date);
  if (d.slots.length === 0) return null;
  const left = d.slots.length - d.done;
  if (left > 0) {
    return {
      title: "今日の出席、まだ記録していません",
      body: d.done > 0 ? `あと${left}コマが未記録です。${data.charName}が待ってるよ！` : `${d.slots.length}コマ分、1分で記録できます。${data.charName}が待ってるよ！`,
    };
  }
  const classes = d.slots.length - (data.records[date]?.cancelled?.length ?? 0);
  return {
    title: "今日もおつかれさま！",
    body: classes > 0 ? `今日は${classes}コマ中${d.attended}コマ出席。記録ありがとう、${data.charName}も成長中！` : `今日の記録はばっちり。ゆっくり休んでね。`,
  };
}

// 全端末に送る。期限切れの端末は戻り値で返す
export async function sendPush(subs: PushSub[], msg: Message): Promise<{ sent: number; gone: string[] }> {
  if (!pushReady) throw new Error("push not configured");
  const payload = JSON.stringify({ ...msg, url: "/" });
  const gone: string[] = [];
  let sent = 0;
  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(sub, payload, { TTL: 60 * 60 * 6, urgency: "normal" });
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) gone.push(sub.endpoint);
      }
    }),
  );
  return { sent, gone };
}
