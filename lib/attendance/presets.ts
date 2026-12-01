import type { Timetable } from "./types";

// 学科ごとの時間割（「R8後期時間割」PDF より。科目名のみ）
// 並びは [日, 月, 火, 水, 木, 金, 土]、各曜日は 1〜6限

export type Preset = {
  id: string;
  label: string;
  term: string;
  periods: number;
  timetable: Timetable;
};

const x3 = (s: string) => [s, s, s];
const none = () => Array.from({ length: 6 }, () => "");

export const PRESETS: Preset[] = [
  {
    id: "r8-late-it1",
    label: "ITエンジニア・IT高度 1年",
    term: "R8後期",
    periods: 6,
    timetable: [
      none(),
      [...x3("アプリ開発"), ...x3("Java")],
      [...x3("Java"), "一般教養", "ビジネス実務", "ビジネス実務"],
      [...x3("Word"), ...x3("PF技術")],
      [...x3("アプリ開発"), ...x3("Java")],
      [...x3("PF技術"), ...x3("IT概論")],
      none(),
    ],
  },
  {
    id: "r8-late-game1",
    label: "ゲームプログラム 1年",
    term: "R8後期",
    periods: 6,
    timetable: [
      none(),
      [...x3("アプリ開発"), ...x3("Java")],
      [...x3("Java"), "一般教養", "ビジネス実務", "ビジネス実務"],
      [...x3("Word"), ...x3("ゲームPRG")],
      [...x3("アプリ開発"), ...x3("Java")],
      [...x3("ゲームPRG"), ...x3("IT概論")],
      none(),
    ],
  },
];

// 編集しても元データが変わらないようにコピーを返す
export function presetTimetable(p: Preset): Timetable {
  return p.timetable.map((row) => [...row]);
}
