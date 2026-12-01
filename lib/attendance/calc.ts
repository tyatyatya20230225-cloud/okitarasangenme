import { withDefaults, type DayRecord, type PeriodRecord, type Settings, type Timetable, type UserData } from "./types";
import { isRegularDay, specialDay, type SpecialDay } from "./calendar";

export type Summary = {
  days: number;
  total: number;
  attended: number;
  absent: number; // 遅刻換算を含む実質の欠席コマ数
  rawAbsent: number;
  late: number;
  official: number; // 公欠のコマ数
  lateAsAbsent: number;
  rate: number | null; // %
  canSkip: number | null; // 学期全体であと何コマ休めるか（マイナスならアウト）
  needStreak: number; // 基準を下回っているとき、何コマ連続出席で回復するか
  streak: number; // 最新から数えて連続で「全部出席」した日数
  xp: number;
};

export function sortedRecords(data: UserData): DayRecord[] {
  return Object.values(data.records).sort((a, b) => a.date.localeCompare(b.date));
}

export function settingsOf(data: UserData): Settings {
  return withDefaults(data.settings);
}

/* ---------- 時間割 ---------- */

export function slotsOf(tt: Timetable | undefined, weekday: number): { period: number; subject: string }[] {
  const row = tt?.[weekday] ?? [];
  return row.map((subject, i) => ({ period: i + 1, subject: subject.trim() })).filter((s) => s.subject);
}

export function weeklyCounts(tt: Timetable | undefined): Map<string, number> {
  const m = new Map<string, number>();
  for (const row of tt ?? []) for (const s of row) if (s.trim()) m.set(s.trim(), (m.get(s.trim()) ?? 0) + 1);
  return m;
}

export function subjectNames(data: UserData): string[] {
  const names = new Set(weeklyCounts(data.timetable).keys());
  for (const r of Object.values(data.records)) for (const p of r.periods ?? []) names.add(p.subject);
  return [...names];
}

export function hasTimetable(data: UserData): boolean {
  return weeklyCounts(data.timetable).size > 0;
}

/* ---------- 出席率の計算（全体・科目共通） ---------- */

type Counts = { total: number; rawAbsent: number; late: number; official?: number };

function judge(c: Counts, s: Settings, termTotal: number) {
  const lateAsAbsent = s.latePerAbsent > 0 ? Math.floor(c.late / s.latePerAbsent) : 0;
  const absent = Math.min(c.total, c.rawAbsent + lateAsAbsent);
  const attended = c.total - absent;
  const rate = c.total > 0 ? (attended / c.total) * 100 : null;
  const req = s.requiredRate / 100;

  const canSkip = termTotal > 0 ? Math.floor(termTotal * (1 - req) + 1e-9) - absent : null;

  let needStreak = 0;
  if (c.total > 0 && attended / c.total < req) {
    needStreak = req >= 1 ? Infinity : Math.ceil((req * c.total - attended) / (1 - req) - 1e-9);
  }
  return { absent, attended, rate, lateAsAbsent, canSkip, needStreak };
}

// 1日分のコマ数を数える（公欠の扱いは設定による。休講は数えない）
export function dayCounts(r: DayRecord, s: Settings) {
  if (!r.periods) return { total: r.total, absent: r.absent, late: r.late, official: 0 };
  let total = 0;
  let absent = 0;
  let late = 0;
  let official = 0;
  for (const p of r.periods) {
    if (p.status === "official") {
      official++;
      if (s.officialAs === "exclude") continue;
    }
    total++;
    if (p.status === "absent") absent++;
    if (p.status === "late") late++;
  }
  return { total, absent, late, official };
}

export function summarize(data: UserData): Summary {
  const s = settingsOf(data);
  const recs = sortedRecords(data);

  let total = 0;
  let rawAbsent = 0;
  let late = 0;
  let official = 0;
  let xp = 0;
  let running = 0;

  for (const rec of recs) {
    const r = dayCounts(rec, s);
    if (r.total === 0) continue; // 全部休講の日は数えない
    total += r.total;
    rawAbsent += r.absent;
    late += r.late;
    official += r.official;

    const attended = r.total - r.absent;
    const perfect = r.absent === 0 && r.late === 0;
    running = perfect ? running + 1 : 0;

    // 出席1コマ=10XP、遅刻は-3XP、皆勤日ボーナス+10、連続ボーナス最大+20
    xp += Math.max(0, attended * 10 - r.late * 3);
    if (perfect) xp += 10 + Math.min(running, 10) * 2;
  }

  const weekly = [...weeklyCounts(data.timetable).values()].reduce((a, b) => a + b, 0);
  const termTotal = s.termWeeks > 0 && weekly > 0 ? weekly * s.termWeeks : s.termTotal;
  const j = judge({ total, rawAbsent, late }, s, termTotal);

  return {
    days: recs.length,
    total,
    rawAbsent,
    late,
    official,
    xp,
    streak: running,
    ...j,
  };
}

export type SubjectStat = {
  subject: string;
  weekly: number; // 週あたりのコマ数
  total: number;
  attended: number;
  absent: number;
  late: number;
  official: number;
  rate: number | null;
  canSkip: number | null;
  needStreak: number;
  level: "danger" | "warn" | "ok" | "none";
};

export function subjectStats(data: UserData): SubjectStat[] {
  const s = settingsOf(data);
  const weekly = weeklyCounts(data.timetable);
  const counts = new Map<string, Counts>();
  for (const name of subjectNames(data)) counts.set(name, { total: 0, rawAbsent: 0, late: 0, official: 0 });

  for (const r of Object.values(data.records)) {
    for (const p of r.periods ?? []) {
      const c = counts.get(p.subject)!;
      if (p.status === "official") {
        c.official = (c.official ?? 0) + 1;
        if (s.officialAs === "exclude") continue;
      }
      c.total++;
      if (p.status === "absent") c.rawAbsent++;
      if (p.status === "late") c.late++;
    }
  }

  const stats: SubjectStat[] = [...counts].map(([subject, c]) => {
    const w = weekly.get(subject) ?? 0;
    const j = judge(c, s, s.termWeeks > 0 ? w * s.termWeeks : 0);
    let level: SubjectStat["level"] = "none";
    if (j.rate !== null) {
      if (j.rate < s.requiredRate || (j.canSkip !== null && j.canSkip < 0)) level = "danger";
      else if (j.rate < s.requiredRate + 5 || (j.canSkip !== null && j.canSkip <= 2)) level = "warn";
      else level = "ok";
    }
    return { subject, weekly: w, total: c.total, late: c.late, official: c.official ?? 0, attended: j.attended, absent: j.absent, rate: j.rate, canSkip: j.canSkip, needStreak: j.needStreak, level };
  });

  const order = { danger: 0, warn: 1, ok: 2, none: 3 };
  return stats.sort((a, b) => order[a.level] - order[b.level] || (a.rate ?? 101) - (b.rate ?? 101));
}

export function countPeriods(periods: PeriodRecord[]) {
  return {
    total: periods.length,
    absent: periods.filter((p) => p.status === "absent").length,
    late: periods.filter((p) => p.status === "late").length,
  };
}

/* ---------- レベル・進化 ---------- */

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
  baby: "ルーキー",
  kid: "レギュラー",
  adult: "エース",
};

export type Mood = "happy" | "normal" | "sad";

export function moodOf(rate: number | null, required: number): Mood {
  if (rate === null) return "normal";
  if (rate >= required + 5) return "happy";
  if (rate >= required) return "normal";
  return "sad";
}

/* ---------- 日付 ---------- */

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const WEEK = ["日", "月", "火", "水", "木", "金", "土"];

export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function formatDate(dateStr: string): string {
  const [, m, d] = dateStr.split("-").map(Number);
  return `${m}/${d}（${WEEK[weekdayOf(dateStr)]}）`;
}

/* ---------- その日の授業と記録の状況（ホームと通知で共通） ---------- */
export type DayProgress = {
  special: SpecialDay | null; // 休み・行事の日
  slots: { period: number; subject: string }[]; // その日のコマ（休み・行事の日はふだんの時間割を出さない）
  done: number; // 記録済み（休講を含む）
  attended: number; // 出席・遅刻・公欠
  recorded: boolean; // その日の記録があるか
};

export function dayProgress(data: UserData, date: string): DayProgress {
  const s = settingsOf(data);
  const special = specialDay(date, s.calendar);
  const rec = data.records[date];
  const recorded = rec?.periods ?? [];
  const cancelled = rec?.cancelled ?? [];
  const base = isRegularDay(date, s) ? slotsOf(data.timetable, weekdayOf(date)) : [];
  const slots = [...base, ...recorded.map(({ period, subject }) => ({ period, subject })), ...cancelled.map((period) => ({ period, subject: data.timetable?.[weekdayOf(date)]?.[period - 1]?.trim() || `${period}限` }))]
    .filter((x, i, a) => a.findIndex((y) => y.period === x.period) === i)
    .sort((a, b) => a.period - b.period);
  const done = slots.filter((x) => recorded.some((p) => p.period === x.period) || cancelled.includes(x.period)).length;
  const attended = recorded.filter((p) => p.status !== "absent").length;
  return { special, slots, done, attended, recorded: !!rec };
}
