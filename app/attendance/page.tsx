import type { Metadata } from "next";
import AttendanceApp from "./AttendanceApp";

export const metadata: Metadata = {
  title: "しゅっせき育成 | 出席管理",
  description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
};

export default function AttendancePage() {
  return <AttendanceApp />;
}
