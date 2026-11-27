import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { ID_RE, loadUser, saveUser } from "@/lib/attendance/store";
import { DEFAULT_SPECIES, isSpecies } from "@/lib/attendance/species";
import { DEFAULT_SETTINGS, type Settings, type UserData } from "@/lib/attendance/types";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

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
  };
}

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!ID_RE.test(id)) return bad("コードの形式が正しくありません");
  const data = await loadUser(id);
  if (!data) return bad("データが見つかりません", 404);
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return bad("リクエストが不正です");
  }

  if (body.type === "create") {
    const data: UserData = {
      id: randomUUID(),
      name: text(body.name, 20, "ななし"),
      charName: text(body.charName, 12, "もちまる"),
      species: isSpecies(body.species) ? body.species : DEFAULT_SPECIES,
      settings: readSettings(body.settings, DEFAULT_SETTINGS),
      records: {},
      createdAt: new Date().toISOString(),
    };
    await saveUser(data);
    return NextResponse.json(data);
  }

  const id = typeof body.id === "string" ? body.id : "";
  if (!ID_RE.test(id)) return bad("コードの形式が正しくありません");
  const data = await loadUser(id);
  if (!data) return bad("データが見つかりません", 404);

  switch (body.type) {
    case "record": {
      const date = String(body.date ?? "");
      if (!DATE_RE.test(date)) return bad("日付が正しくありません");
      const total = int(body.total, 1, 12, data.settings.komaPerDay);
      const absent = int(body.absent, 0, total, 0);
      const late = int(body.late, 0, total - absent, 0);
      data.records[date] = { date, total, absent, late };
      break;
    }
    case "deleteRecord": {
      const date = String(body.date ?? "");
      delete data.records[date];
      break;
    }
    case "settings": {
      data.name = text(body.name, 20, data.name);
      data.charName = text(body.charName, 12, data.charName);
      if (isSpecies(body.species)) data.species = body.species;
      data.settings = readSettings(body.settings, data.settings);
      break;
    }
    default:
      return bad("不明な操作です");
  }

  await saveUser(data);
  return NextResponse.json(data);
}
