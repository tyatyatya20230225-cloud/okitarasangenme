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
