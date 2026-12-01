import type { SpeciesId } from "./species";
import type { CalendarId } from "./calendar";

export type Status = "present" | "late" | "absent" | "official"; // official = 公欠

// 1コマ分の記録（休講のコマは記録しない）
export type PeriodRecord = {
  period: number; // 何限か（1〜）
  subject: string;
  status: Status;
};

// 1日分の出席記録（授業がない日は記録しない）
export type DayRecord = {
  date: string; // YYYY-MM-DD
  total: number; // その日の授業コマ数
  absent: number; // 欠席したコマ数
  late: number; // 遅刻したコマ数（出席扱い。ただし設定で欠席に換算）
  periods?: PeriodRecord[]; // 時間割から記録した場合のコマごとの内訳
  cancelled?: number[]; // 休講だった時限（午前で終わった日など）
};

// [曜日 0=日〜6=土][時限-1] = 科目名（空文字は授業なし）
export type Timetable = string[][];

export type Settings = {
  requiredRate: number; // 必要な出席率（%）
  komaPerDay: number; // 時間割がない日に使うコマ数
  termTotal: number; // 旧設定：学期の総コマ数（0 = 未設定）
  latePerAbsent: number; // 遅刻◯回で欠席1回。0 = 換算しない
  termWeeks: number; // 学期の授業週数（0 = 未設定）
  periodsPerDay: number; // 時間割の1日の最大時限
  officialAs: "present" | "exclude"; // 公欠の扱い：出席扱い／計算に入れない
  calendar: CalendarId; // 年間スケジュール（休みの日は時間割を出さない）
};

// プッシュ通知の購読情報（端末ごと）
export type PushSub = { endpoint: string; keys: { p256dh: string; auth: string } };

export type NotifySettings = {
  enabled: boolean;
  time: string; // "HH:MM"（日本時間）
  subs: PushSub[];
};

export const DEFAULT_NOTIFY_TIME = "18:00";

export type UserData = {
  id: string;
  name: string;
  charName: string;
  species?: SpeciesId | string;
  timetable?: Timetable;
  settings: Settings;
  records: Record<string, DayRecord>;
  notify?: NotifySettings;
  auth?: { loginId: string; salt?: string; hash?: string }; // salt・hash はサーバーだけが持つ
  createdAt: string;
};

export const DEFAULT_SETTINGS: Settings = {
  requiredRate: 80,
  komaPerDay: 4,
  termTotal: 0,
  latePerAbsent: 3,
  termWeeks: 15,
  periodsPerDay: 5,
  officialAs: "present",
  calendar: "r8-1",
};

export const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"] as const;
export const SCHOOL_DAYS = [1, 2, 3, 4, 5, 6] as const; // 月〜土

export function emptyTimetable(periods: number): Timetable {
  return Array.from({ length: 7 }, () => Array.from({ length: periods }, () => ""));
}

// 設定が古いデータでも欠けた項目を補う
export function withDefaults(s: Partial<Settings>): Settings {
  return { ...DEFAULT_SETTINGS, termWeeks: 0, ...s };
}
