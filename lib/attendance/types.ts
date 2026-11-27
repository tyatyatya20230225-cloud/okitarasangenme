import type { SpeciesId } from "./species";

// 1日分の出席記録（授業がない日は記録しない）
export type DayRecord = {
  date: string; // YYYY-MM-DD
  total: number; // その日の授業コマ数
  absent: number; // 欠席したコマ数
  late: number; // 遅刻したコマ数（出席扱い。ただし設定で欠席に換算）
};

export type Settings = {
  requiredRate: number; // 必要な出席率（%）
  komaPerDay: number; // 1日のふだんのコマ数
  termTotal: number; // 学期（年間）の総コマ数。0 = 未設定
  latePerAbsent: number; // 遅刻◯回で欠席1回。0 = 換算しない
};

export type UserData = {
  id: string;
  name: string;
  charName: string;
  species?: SpeciesId; // 以前のデータには無いので省略可（なければ mochi）
  settings: Settings;
  records: Record<string, DayRecord>;
  createdAt: string;
};

export const DEFAULT_SETTINGS: Settings = {
  requiredRate: 80,
  komaPerDay: 4,
  termTotal: 0,
  latePerAbsent: 3,
};
