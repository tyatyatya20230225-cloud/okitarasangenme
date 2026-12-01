// サーバー専用：パスワードのハッシュ化と照合
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export const LOGIN_ID_RE = /^[a-z0-9_.-]{3,20}$/;
export const PASSWORD_MIN = 6;

export function normalizeLoginId(v: unknown): string {
  return typeof v === "string" ? v.trim().toLowerCase() : "";
}

export async function hashPassword(pw: string): Promise<{ salt: string; hash: string }> {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return { salt: salt.toString("base64"), hash: hash.toString("base64") };
}

export async function verifyPassword(pw: string, salt: string, hash: string): Promise<boolean> {
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(pw, Buffer.from(salt, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
