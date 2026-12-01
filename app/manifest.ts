import type { MetadataRoute } from "next";

// ホーム画面に追加したときの設定（Android など）
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Attend+",
    short_name: "Attend+",
    description: "授業に出るとキャラが育つ、ゲーム感覚の出席管理アプリ",
    start_url: "/",
    display: "standalone",
    background_color: "#07070b",
    theme_color: "#07070b",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
