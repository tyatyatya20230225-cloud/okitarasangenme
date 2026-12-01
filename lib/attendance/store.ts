import { promises as fs } from "fs";
import path from "path";
import type { UserData } from "./types";

export const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function checkId(id: string) {
  if (!ID_RE.test(id)) throw new Error("invalid id");
}

/* ---------- 本番（Vercel）: Upstash Redis の REST API ---------- */
// Vercel の Marketplace で Upstash Redis を追加すると、以下の環境変数が自動で設定される
const REDIS_URL = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const useRedis = Boolean(REDIS_URL && REDIS_TOKEN);

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(REDIS_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  const json = (await res.json()) as { result?: unknown; error?: string };
  if (!res.ok || json.error) throw new Error(`Redis error: ${json.error ?? res.status}`);
  return json.result;
}

const keyOf = (id: string) => `attendance:user:${id}`;

/* ---------- ローカル開発: data/users/<id>.json ---------- */
const DIR = path.join(process.cwd(), "data", "users");
const fileOf = (id: string) => path.join(DIR, `${id}.json`);

export async function loadUser(id: string): Promise<UserData | null> {
  checkId(id);
  if (useRedis) {
    const text = await redis(["GET", keyOf(id)]);
    return typeof text === "string" ? (JSON.parse(text) as UserData) : null;
  }
  try {
    return JSON.parse(await fs.readFile(fileOf(id), "utf8")) as UserData;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function saveUser(data: UserData): Promise<void> {
  checkId(data.id);
  const text = JSON.stringify(data);
  if (useRedis) {
    await redis(["SET", keyOf(data.id), text]);
    return;
  }
  await fs.mkdir(DIR, { recursive: true });
  const file = fileOf(data.id);
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, text, "utf8");
  await fs.rename(tmp, file);
}

/* ---------- 通知：通知をオンにしている人の一覧と、その日に送ったかどうか ---------- */
const NOTIFY_SET = "attendance:notify-users";
const sentKey = (id: string) => `attendance:notified:${id}`;
const NOTIFY_FILE = path.join(process.cwd(), "data", "notify.json");

type NotifyFile = { users: string[]; sent: Record<string, string> };

async function readNotifyFile(): Promise<NotifyFile> {
  try {
    return JSON.parse(await fs.readFile(NOTIFY_FILE, "utf8")) as NotifyFile;
  } catch {
    return { users: [], sent: {} };
  }
}
async function writeNotifyFile(f: NotifyFile) {
  await fs.mkdir(path.dirname(NOTIFY_FILE), { recursive: true });
  await fs.writeFile(NOTIFY_FILE, JSON.stringify(f), "utf8");
}

export async function setNotifyUser(id: string, on: boolean): Promise<void> {
  checkId(id);
  if (useRedis) {
    await redis([on ? "SADD" : "SREM", NOTIFY_SET, id]);
    return;
  }
  const f = await readNotifyFile();
  f.users = on ? [...new Set([...f.users, id])] : f.users.filter((u) => u !== id);
  await writeNotifyFile(f);
}

export async function listNotifyUsers(): Promise<string[]> {
  if (useRedis) return ((await redis(["SMEMBERS", NOTIFY_SET])) as string[]) ?? [];
  return (await readNotifyFile()).users;
}

// 今日すでに送っていれば false。送っていなければ印をつけて true（2重送信を防ぐ）
export async function markSent(id: string, date: string): Promise<boolean> {
  checkId(id);
  if (useRedis) {
    const prev = await redis(["GETSET", sentKey(id), date]);
    if (prev !== date) await redis(["EXPIRE", sentKey(id), 60 * 60 * 48]);
    return prev !== date;
  }
  const f = await readNotifyFile();
  if (f.sent[id] === date) return false;
  f.sent[id] = date;
  await writeNotifyFile(f);
  return true;
}

export async function wasSent(id: string, date: string): Promise<boolean> {
  checkId(id);
  if (useRedis) return (await redis(["GET", sentKey(id)])) === date;
  return (await readNotifyFile()).sent[id] === date;
}

/* ---------- アカウント：ログインID → ユーザーID ---------- */
const loginKey = (loginId: string) => `attendance:login:${loginId}`;
const failKey = (loginId: string) => `attendance:loginfail:${loginId}`;
const LOGIN_FILE = path.join(process.cwd(), "data", "logins.json");

type LoginFile = { owners: Record<string, string>; fails: Record<string, { n: number; until: number }> };

async function readLoginFile(): Promise<LoginFile> {
  try {
    return JSON.parse(await fs.readFile(LOGIN_FILE, "utf8")) as LoginFile;
  } catch {
    return { owners: {}, fails: {} };
  }
}
async function writeLoginFile(f: LoginFile) {
  await fs.mkdir(path.dirname(LOGIN_FILE), { recursive: true });
  await fs.writeFile(LOGIN_FILE, JSON.stringify(f), "utf8");
}

// ログインIDを確保する。ほかの人が使っていれば false
export async function claimLogin(loginId: string, id: string): Promise<boolean> {
  checkId(id);
  if (useRedis) {
    if ((await redis(["SET", loginKey(loginId), id, "NX"])) === "OK") return true;
    return (await redis(["GET", loginKey(loginId)])) === id;
  }
  const f = await readLoginFile();
  if (f.owners[loginId] && f.owners[loginId] !== id) return false;
  f.owners[loginId] = id;
  await writeLoginFile(f);
  return true;
}

export async function releaseLogin(loginId: string, id: string): Promise<void> {
  if (useRedis) {
    if ((await redis(["GET", loginKey(loginId)])) === id) await redis(["DEL", loginKey(loginId)]);
    return;
  }
  const f = await readLoginFile();
  if (f.owners[loginId] === id) delete f.owners[loginId];
  await writeLoginFile(f);
}

export async function findLogin(loginId: string): Promise<string | null> {
  if (useRedis) {
    const v = await redis(["GET", loginKey(loginId)]);
    return typeof v === "string" ? v : null;
  }
  return (await readLoginFile()).owners[loginId] ?? null;
}

// ログイン失敗の回数（15分で10回までに制限）
const FAIL_LIMIT = 10;
const FAIL_WINDOW = 15 * 60;

export async function loginLocked(loginId: string): Promise<boolean> {
  if (useRedis) return Number((await redis(["GET", failKey(loginId)])) ?? 0) >= FAIL_LIMIT;
  const e = (await readLoginFile()).fails[loginId];
  return !!e && e.until > Date.now() && e.n >= FAIL_LIMIT;
}

export async function recordLoginFail(loginId: string): Promise<void> {
  if (useRedis) {
    const n = Number(await redis(["INCR", failKey(loginId)]));
    if (n === 1) await redis(["EXPIRE", failKey(loginId), FAIL_WINDOW]);
    return;
  }
  const f = await readLoginFile();
  const e = f.fails[loginId];
  f.fails[loginId] = e && e.until > Date.now() ? { ...e, n: e.n + 1 } : { n: 1, until: Date.now() + FAIL_WINDOW * 1000 };
  await writeLoginFile(f);
}

export async function clearLoginFails(loginId: string): Promise<void> {
  if (useRedis) {
    await redis(["DEL", failKey(loginId)]);
    return;
  }
  const f = await readLoginFile();
  delete f.fails[loginId];
  await writeLoginFile(f);
}
