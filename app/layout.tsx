import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, Orbitron, Zen_Kaku_Gothic_New } from "next/font/google";
import { THEME_BOOT_SCRIPT } from "@/lib/attendance/theme-boot";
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
  title: "Attend+ | 出席管理",
  description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
  applicationName: "Attend+",
  // iPhone の「ホーム画面に追加」用
  appleWebApp: {
    capable: true,
    title: "Attend+",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07070b" },
    { media: "(prefers-color-scheme: light)", color: "#f2f3f8" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" suppressHydrationWarning className={`h-full antialiased ${body.variable} ${display.variable} ${tech.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
