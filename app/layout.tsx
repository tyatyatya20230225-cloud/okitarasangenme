import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Orbitron, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";

// 本文：すっきりしたゴシック
const body = Zen_Kaku_Gothic_New({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-body-src",
  display: "swap",
  preload: false,
});

// 見出し：極太ゴシック
const display = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display-src",
  display: "swap",
  preload: false,
});

// 数字・英字：SF風
const tech = Orbitron({
  weight: ["500", "700", "900"],
  subsets: ["latin"],
  variable: "--font-tech-src",
  display: "swap",
});

export const metadata: Metadata = {
  title: "しゅっせき育成 | 出席管理",
  description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
};

export const viewport: Viewport = {
  themeColor: "#07070b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`h-full antialiased ${body.variable} ${display.variable} ${tech.variable}`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
