import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "しゅっせき育成 | 出席管理",
  description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
