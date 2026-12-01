import { NextResponse, type NextRequest } from "next/server";
import { listNotifyUsers, loadUser, markSent, saveUser, setNotifyUser, wasSent } from "@/lib/attendance/store";
import { dailyMessage, nowJst, pushReady, sendPush } from "@/lib/attendance/notify";

// 数分おきに呼ばれ、設定した時刻を過ぎた人にその日の通知を1回だけ送る
// （GitHub Actions が5分おき、Vercel Cron が1日1回の予備として呼ぶ）
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  // CRON_SECRET を設定した場合だけ確認する（送る内容は1日1回なので、誰が呼んでも2重には届かない）
  if (secret && auth !== `Bearer ${secret}` && req.nextUrl.searchParams.get("key") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!pushReady) return NextResponse.json({ error: "push not configured" }, { status: 503 });

  const { date, time } = nowJst();
  const ids = await listNotifyUsers();
  let sent = 0;
  for (const id of ids) {
    try {
      if (await wasSent(id, date)) continue;
      const data = await loadUser(id);
      const n = data?.notify;
      if (!data || !n?.enabled || n.subs.length === 0) {
        await setNotifyUser(id, false);
        continue;
      }
      if (time < n.time) continue;
      const msg = dailyMessage(data, date);
      if (!(await markSent(id, date)) || !msg) continue;
      const r = await sendPush(n.subs, msg);
      sent += r.sent;
      if (r.gone.length) {
        const fresh = (await loadUser(id)) ?? data;
        const subs = (fresh.notify?.subs ?? []).filter((x) => !r.gone.includes(x.endpoint));
        fresh.notify = { ...(fresh.notify ?? n), subs, enabled: subs.length > 0 && (fresh.notify?.enabled ?? true) };
        await saveUser(fresh);
        if (subs.length === 0) await setNotifyUser(id, false);
      }
    } catch (e) {
      console.error("notify failed", id, e);
    }
  }
  return NextResponse.json({ date, time, users: ids.length, sent });
}
