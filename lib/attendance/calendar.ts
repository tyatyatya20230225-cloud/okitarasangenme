// 年間スケジュール（R8 情報系・年スケ ver2 より）
// off   = 祝日・長期休みなど、学校が休みの日
// event = 試験・国試対策・行事など、ふだんの時間割では授業をしない日
// note  = ふだんどおり授業はあるが、お知らせがある日
import type { Settings } from "./types";

export type CalendarId = "r8-1" | "r8-2" | "none";
export type DayKind = "off" | "event" | "note";
export type SpecialDay = { kind: DayKind; label: string };

type Entry = { from: string; to?: string; kind: DayKind; label: string; grade?: 1 | 2 };

export const CALENDARS: { id: CalendarId; label: string; desc: string }[] = [
  { id: "r8-1", label: "R8 情報系 1年", desc: "2026年4月〜2027年3月" },
  { id: "r8-2", label: "R8 情報系 2年", desc: "2026年4月〜2027年3月" },
  { id: "none", label: "使わない", desc: "毎週の時間割をそのまま表示" },
];

// 上にあるものほど優先（1日だけの予定を先に、長い期間を後に書く）
const R8: Entry[] = [
  /* ---------- 祝日・特別休暇 ---------- */
  { from: "2026-04-29", kind: "off", label: "昭和の日" },
  { from: "2026-04-30", to: "2026-05-01", kind: "off", label: "特別休暇" },
  { from: "2026-05-03", kind: "off", label: "憲法記念日" },
  { from: "2026-05-04", kind: "off", label: "みどりの日" },
  { from: "2026-05-05", kind: "off", label: "こどもの日" },
  { from: "2026-05-06", kind: "off", label: "振替休日" },
  { from: "2026-07-20", kind: "off", label: "海の日" },
  { from: "2026-09-21", kind: "off", label: "敬老の日" },
  { from: "2026-09-22", kind: "off", label: "国民の休日" },
  { from: "2026-09-23", kind: "off", label: "秋分の日" },
  { from: "2026-10-12", kind: "off", label: "スポーツの日" },
  { from: "2026-11-03", kind: "off", label: "文化の日" },
  { from: "2026-11-23", kind: "off", label: "勤労感謝の日" },
  { from: "2027-01-01", kind: "off", label: "元日" },
  { from: "2027-01-11", kind: "off", label: "成人の日" },
  { from: "2027-02-11", kind: "off", label: "建国記念の日" },
  { from: "2027-02-23", kind: "off", label: "天皇誕生日" },
  { from: "2027-03-22", kind: "off", label: "春分の日" },

  /* ---------- 行事・試験（1日だけ） ---------- */
  { from: "2026-04-09", kind: "event", label: "入学式", grade: 1 },
  { from: "2026-04-10", kind: "event", label: "全体オリエンテーション", grade: 1 },
  { from: "2026-04-13", kind: "event", label: "クラスオリエンテーション" },
  { from: "2026-05-08", kind: "event", label: "球技大会" },
  { from: "2026-06-19", kind: "note", label: "情報処理検定 1部（IT）", grade: 1 },
  { from: "2026-09-11", kind: "event", label: "情報処理検定 2部・J検2級", grade: 1 },
  { from: "2026-09-11", kind: "event", label: "CSBM", grade: 2 },
  { from: "2026-12-11", kind: "event", label: "大樹祭（仮）" },
  { from: "2026-12-18", kind: "event", label: "終業日" },
  { from: "2027-03-10", kind: "event", label: "卒業式", grade: 2 },

  /* ---------- 期間 ---------- */
  { from: "2026-04-01", to: "2026-04-08", kind: "off", label: "入学前", grade: 1 },
  { from: "2026-04-01", to: "2026-04-12", kind: "off", label: "春休み", grade: 2 },
  { from: "2026-06-25", to: "2026-06-26", kind: "event", label: "県専各スポーツ大会" },
  { from: "2026-07-21", to: "2026-07-24", kind: "event", label: "期末試験" },
  { from: "2026-07-27", to: "2026-07-31", kind: "event", label: "追試" },
  { from: "2026-08-01", to: "2026-08-30", kind: "off", label: "夏休み" },
  { from: "2026-09-14", to: "2026-10-09", kind: "event", label: "国試対策" },
  { from: "2026-10-13", to: "2026-10-16", kind: "event", label: "国家試験 受験期間" },
  { from: "2026-12-19", to: "2027-01-06", kind: "off", label: "冬休み" },
  { from: "2027-01-18", to: "2027-01-22", kind: "event", label: "後期末試験" },
  { from: "2027-01-25", to: "2027-01-29", kind: "event", label: "追試" },
  // 1年：2月は国試対策、3月は国家試験・就職対策、月末から春休み
  { from: "2027-02-02", to: "2027-02-26", kind: "event", label: "国試対策", grade: 1 },
  { from: "2027-03-01", to: "2027-03-05", kind: "event", label: "国家試験 受験期間", grade: 1 },
  { from: "2027-03-08", to: "2027-03-26", kind: "event", label: "就職対策", grade: 1 },
  { from: "2027-03-29", to: "2027-03-31", kind: "off", label: "春休み", grade: 1 },
  { from: "2027-01-30", to: "2027-03-31", kind: "off", label: "後期の授業は終了", grade: 1 },
  // 2年：2月から宅習期間
  { from: "2027-01-30", to: "2027-03-31", kind: "off", label: "宅習期間", grade: 2 },
];

function gradeOf(id: CalendarId): 1 | 2 | null {
  return id === "r8-1" ? 1 : id === "r8-2" ? 2 : null;
}

// その日が休み・行事の日なら内容を返す（ふだんどおりの日は null）
export function specialDay(date: string, calendar: CalendarId | undefined): SpecialDay | null {
  const grade = gradeOf(calendar ?? "none");
  if (!grade) return null;
  const hit = R8.find((e) => (!e.grade || e.grade === grade) && date >= e.from && date <= (e.to ?? e.from));
  return hit ? { kind: hit.kind, label: hit.label } : null;
}

// ふだんの時間割どおりに授業がある日か
export function isRegularDay(date: string, s: Pick<Settings, "calendar">): boolean {
  const sp = specialDay(date, s.calendar);
  return !sp || sp.kind === "note";
}

export function isCalendarId(v: unknown): v is CalendarId {
  return CALENDARS.some((c) => c.id === v);
}
