import type { DayRecord, UserData } from "./types";

export type Summary = {
  days: number;
  total: number;
  attended: number;
  absent: number; // 遅刻換算を含む実質の欠席コマ数
  rawAbsent: number;
  late: number;
  lateAsAbsent: number;
  rate: number | null; // %
  canSkip: number | null; // 総コマ数が設定されているとき、あと何コマ休めるか（マイナスならアウト）
  needStreak: number; // 基準を下回っているとき、何コマ連続出席で回復するか
  streak: number; // 最新から数えて連続で「全部出席」した日数
  xp: number;
};

export function sortedRecords(data: UserData): DayRecord[] {
  return Object.values(data.records).sort((a, b) => a.date.localeCompare(b.date));
}

export function summarize(data: UserData): Summary {
  const s = data.settings;
  const recs = sortedRecords(data);

  let total = 0;
  let rawAbsent = 0;
  let late = 0;
  let xp = 0;
  let running = 0;

  for (const r of recs) {
    total += r.total;
    rawAbsent += r.absent;
    late += r.late;

    const attended = r.total - r.absent;
    const perfect = r.total > 0 && r.absent === 0 && r.late === 0;
    running = perfect ? running + 1 : 0;

    // 出席1コマ=10XP、遅刻は-3XP、皆勤日ボーナス+10、連続ボーナス最大+20
    xp += Math.max(0, attended * 10 - r.late * 3);
    if (perfect) xp += 10 + Math.min(running, 10) * 2;
  }

  const lateAsAbsent = s.latePerAbsent > 0 ? Math.floor(late / s.latePerAbsent) : 0;
  const absent = Math.min(total, rawAbsent + lateAsAbsent);
  const attended = total - absent;
  const rate = total > 0 ? (attended / total) * 100 : null;
  const req = s.requiredRate / 100;

  let canSkip: number | null = null;
  if (s.termTotal > 0) {
    const maxAbsent = Math.floor(s.termTotal * (1 - req) + 1e-9);
    canSkip = maxAbsent - absent;
  }

  let needStreak = 0;
  if (total > 0 && attended / total < req) {
    needStreak = req >= 1 ? Infinity : Math.ceil((req * total - attended) / (1 - req) - 1e-9);
  }

  return {
    days: recs.length,
    total,
    attended,
    absent,
    rawAbsent,
    late,
    lateAsAbsent,
    rate,
    canSkip,
    needStreak,
    streak: running,
    xp,
  };
}

export type LevelInfo = { level: number; current: number; next: number };

// Lv1→2 に50XP、以降必要XPが25ずつ増える
export function levelInfo(xp: number): LevelInfo {
  let level = 1;
  let need = 50;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    level++;
    need += 25;
  }
  return { level, current: rest, next: need };
}

export type Stage = "egg" | "baby" | "kid" | "adult";

export function stageOf(level: number): Stage {
  if (level >= 10) return "adult";
  if (level >= 6) return "kid";
  if (level >= 3) return "baby";
  return "egg";
}

export const STAGE_LABEL: Record<Stage, string> = {
  egg: "たまご",
  baby: "ベビー",
  kid: "キッズ",
  adult: "おとな",
};

export type Mood = "happy" | "normal" | "sad";

export function moodOf(rate: number | null, required: number): Mood {
  if (rate === null) return "normal";
  if (rate >= required + 5) return "happy";
  if (rate >= required) return "normal";
  return "sad";
}

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const w = WEEK[new Date(y, m - 1, d).getDay()];
  return `${m}/${d}（${w}）`;
}
