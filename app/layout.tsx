import type { Metadata } from "next";
import { M_PLUS_Rounded_1c, Mochiy_Pop_One } from "next/font/google";
import "./globals.css";

// 本文：まるっこいゴシック
const rounded = M_PLUS_Rounded_1c({
  weight: ["400", "700", "800"],
  subsets: ["latin"],
  variable: "--font-rounded-src",
  display: "swap",
  preload: false,
});

// 見出し：ぽってりポップ体
const pop = Mochiy_Pop_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pop-src",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "しゅっせき育成 | 出席管理",
  description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`h-full antialiased ${rounded.variable} ${pop.variable}`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
