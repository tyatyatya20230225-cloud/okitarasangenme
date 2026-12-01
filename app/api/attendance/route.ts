import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import {
  ID_RE,
  claimLogin,
  clearLoginFails,
  findLogin,
  loadUser,
  loginLocked,
  recordLoginFail,
  releaseLogin,
  saveUser,
  setNotifyUser,
} from "@/lib/attendance/store";
import { LOGIN_ID_RE, PASSWORD_MIN, hashPassword, normalizeLoginId, verifyPassword } from "@/lib/attendance/auth";
import { isCalendarId } from "@/lib/attendance/calendar";
import { dailyMessage, nowJst, pushReady, sendPush } from "@/lib/attendance/notify";
import { normalizeSpecies, speciesInfo } from "@/lib/attendance/species";
import { countPeriods } from "@/lib/attendance/calc";
import { DEFAULT_SETTINGS, withDefaults, DEFAULT_NOTIFY_TIME, type PeriodRecord, type PushSub, type Settings, type Status, type Timetable, type UserData } from "@/lib/attendance/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const STATUSES: Status[] = ["present", "late", "absent", "official"];
const MAX_PERIODS = 10;

function int(v: unknown, min: number, max: number, fallback: number): number {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function text(v: unknown, max: number, fallback: string): string {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || fallback;
}

function readSettings(v: unknown, base: Settings): Settings {
  const o = (v ?? {}) as Record<string, unknown>;
  return {
    requiredRate: int(o.requiredRate, 1, 100, base.requiredRate),
    komaPerDay: int(o.komaPerDay, 1, 12, base.komaPerDay),
    termTotal: int(o.termTotal, 0, 5000, base.termTotal),
    latePerAbsent: int(o.latePerAbsent, 0, 10, base.latePerAbsent),
    termWeeks: int(o.termWeeks, 0, 52, base.termWeeks),
    periodsPerDay: int(o.periodsPerDay, 1, MAX_PERIODS, base.periodsPerDay),
    officialAs: o.officialAs === "exclude" || o.officialAs === "present" ? o.officialAs : base.officialAs,
    calendar: isCalendarId(o.calendar) ? o.calendar : base.calendar,
  };
}

function readTimetable(v: unknown, periods: number): Timetable {
  const rows = Array.isArray(v) ? v : [];
  return Array.from({ length: 7 }, (_, d) => {
    const row = Array.isArray(rows[d]) ? rows[d] : [];
    return Array.from({ length: periods }, (_, i) => (typeof row[i] === "string" ? row[i].trim().slice(0, 30) : ""));
  });
}

function readPeriods(v: unknown): PeriodRecord[] {
  if (!Array.isArray(v)) return [];
  const byPeriod = new Map<number, PeriodRecord>();
  for (const item of v.slice(0, MAX_PERIODS)) {
    const o = (item ?? {}) as Record<string, unknown>;
    const period = int(o.period, 1, MAX_PERIODS, 0);
    const subject = text(o.subject, 30, "");
    const status = STATUSES.find((s) => s === o.status);
    if (period && subject && status) byPeriod.set(period, { period, subject, status });
  }
  return [...byPeriod.values()].sort((a, b) => a.period - b.period);
}

// 休講の時限（記録したコマとは重ならないようにする）
function readCancelled(v: unknown, periods: PeriodRecord[]): number[] {
  if (!Array.isArray(v)) return [];
  const used = new Set(periods.map((p) => p.period));
  const list = v.map((n) => int(n, 1, MAX_PERIODS, 0)).filter((n) => n && !used.has(n));
  return [...new Set(list)].sort((a, b) => a - b);
}

const TIME_RE = /^([01]\d|2[0-3]):(00|15|30|45)$/;

function readSub(v: unknown): PushSub | null {
  const o = (v ?? {}) as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  const { endpoint } = o;
  const p256dh = o.keys?.p256dh;
  const auth = o.keys?.auth;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || endpoint.length > 1000) return null;
  if (typeof p256dh !== "string" || typeof auth !== "string" || p256dh.length > 200 || auth.length > 100) return null;
  return { endpoint, keys: { p256dh, auth } };
}

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

// パスワードのハッシュは端末に返さない
function out(data: UserData) {
  return NextResponse.json({ ...data, auth: data.auth ? { loginId: data.auth.loginId } : undefined });
}

// ログインIDとパスワードの形をチェック。問題があればエラーメッセージ
function checkAccount(loginId: string, password: unknown): string | null {
  if (!LOGIN_ID_RE.test(loginId)) return "IDは半角の英小文字・数字・記号（_ . -）で3〜20文字にしてください";
  if (typeof password !== "string" || password.length < PASSWORD_MIN || password.length > 100) return `パスワードは${PASSWORD_MIN}文字以上にしてください`;
  return null;
}

// アカウントを設定する（IDの確保とパスワードのハッシュ化）。失敗したらエラーメッセージ
async function setAccount(data: UserData, loginId: string, password: string): Promise<string | null> {
  const err = checkAccount(loginId, password);
  if (err) return err;
  if (!(await claimLogin(loginId, data.id))) return "そのIDはすでに使われています。別のIDにしてください";
  const old = data.auth?.loginId;
  if (old && old !== loginId) await releaseLogin(old, data.id);
  data.auth = { loginId, ...(await hashPassword(password)) };
  return null;
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!ID_RE.test(id)) return bad("コードの形式が正しくありません");
  const data = await loadUser(id);
  if (!data) return bad("データが見つかりません", 404);
  return out(data);
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("リクエストが不正です");
  }

  if (body.type === "create") {
    const settings = readSettings(body.settings, DEFAULT_SETTINGS);
    const data: UserData = {
      id: randomUUID(),
      name: text(body.name, 20, "ななし"),
      charName: text(body.charName, 12, speciesInfo(normalizeSpecies(body.species)).name),
      species: normalizeSpecies(body.species),
      timetable: readTimetable(body.timetable, settings.periodsPerDay),
      settings,
      records: {},
      createdAt: new Date().toISOString(),
    };
    // アカウントも一緒に作る（任意）
    const loginId = normalizeLoginId(body.loginId);
    if (loginId) {
      const err = await setAccount(data, loginId, String(body.password ?? ""));
      if (err) return bad(err);
    }
    await saveUser(data);
    return out(data);
  }

  if (body.type === "login") {
    const loginId = normalizeLoginId(body.loginId);
    const password = typeof body.password === "string" ? body.password : "";
    const fail = "IDかパスワードがちがいます";
    if (!LOGIN_ID_RE.test(loginId) || !password) return bad(fail, 401);
    if (await loginLocked(loginId)) return bad("ログインの失敗が続いたため、15分ほどロックしています。時間をおいて試してください", 429);
    const owner = await findLogin(loginId);
    const user = owner ? await loadUser(owner) : null;
    const a = user?.auth;
    if (!user || !a?.salt || !a.hash || a.loginId !== loginId || !(await verifyPassword(password, a.salt, a.hash))) {
      await recordLoginFail(loginId);
      return bad(fail, 401);
    }
    await clearLoginFails(loginId);
    return out(user);
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!ID_RE.test(id)) return bad("コードの形式が正しくありません");
  const data = await loadUser(id);
  if (!data) return bad("データが見つかりません", 404);
  const current = withDefaults(data.settings);

  switch (body.type) {
    case "record": {
      const date = String(body.date ?? "");
      if (!DATE_RE.test(date)) return bad("日付が正しくありません");
      if (Array.isArray(body.periods)) {
        // 時間割からのコマごとの記録
        const periods = readPeriods(body.periods);
        const cancelled = readCancelled(body.cancelled, periods);
        if (periods.length === 0 && cancelled.length === 0) delete data.records[date];
        else data.records[date] = { date, ...countPeriods(periods), periods, ...(cancelled.length ? { cancelled } : {}) };
      } else {
        // コマ数だけの記録（時間割がない日）
        const total = int(body.total, 1, 12, current.komaPerDay);
        const absent = int(body.absent, 0, total, 0);
        const late = int(body.late, 0, total - absent, 0);
        data.records[date] = { date, total, absent, late };
      }
      break;
    }
    case "deleteRecord": {
      delete data.records[String(body.date ?? "")];
      break;
    }
    case "settings": {
      data.name = text(body.name, 20, data.name);
      data.charName = text(body.charName, 12, data.charName);
      if (body.species !== undefined) data.species = normalizeSpecies(body.species);
      data.settings = readSettings(body.settings, current);
      break;
    }
    case "timetable": {
      data.settings = { ...current, periodsPerDay: int(body.periodsPerDay, 1, MAX_PERIODS, current.periodsPerDay) };
      data.timetable = readTimetable(body.timetable, data.settings.periodsPerDay);
      break;
    }
    case "notify": {
      // 通知のオン・オフと時刻。subscription があればこの端末を登録する
      const prev = data.notify ?? { enabled: false, time: DEFAULT_NOTIFY_TIME, subs: [] };
      const time = typeof body.time === "string" && TIME_RE.test(body.time) ? body.time : prev.time;
      let subs = prev.subs;
      const sub = readSub(body.subscription);
      if (sub) subs = [...subs.filter((x) => x.endpoint !== sub.endpoint), sub].slice(-5);
      if (typeof body.removeEndpoint === "string") subs = subs.filter((x) => x.endpoint !== body.removeEndpoint);
      const enabled = (typeof body.enabled === "boolean" ? body.enabled : prev.enabled) && subs.length > 0;
      data.notify = { enabled, time, subs };
      await setNotifyUser(data.id, enabled);
      break;
    }
    case "testNotify": {
      if (!pushReady) return bad("通知の準備ができていません（サーバーの設定が必要です）", 503);
      const subs = data.notify?.subs ?? [];
      if (subs.length === 0) return bad("この端末の通知がオンになっていません");
      const msg = dailyMessage(data, nowJst().date) ?? { title: "Attend+ のテスト通知", body: "今日は授業がない日なので、本番の通知は届きません。" };
      const { sent, gone } = await sendPush(subs, msg);
      if (gone.length) {
        data.notify = { ...data.notify!, subs: subs.filter((x) => !gone.includes(x.endpoint)) };
        break;
      }
      if (sent === 0) return bad("通知を送れませんでした。通知をいったんオフにして、もう一度オンにしてください。", 502);
      return out(data);
    }
    case "account": {
      // アカウントの登録・ID変更・パスワード変更。登録済みなら今のパスワードが必要
      const a = data.auth;
      if (a?.salt && a.hash) {
        const cur = typeof body.currentPassword === "string" ? body.currentPassword : "";
        if (!cur || !(await verifyPassword(cur, a.salt, a.hash))) return bad("今のパスワードがちがいます", 401);
      }
      const err = await setAccount(data, normalizeLoginId(body.loginId) || a?.loginId || "", String(body.password ?? ""));
      if (err) return bad(err);
      break;
    }
    default:
      return bad("不明な操作です");
  }

  await saveUser(data);
  return out(data);
}
