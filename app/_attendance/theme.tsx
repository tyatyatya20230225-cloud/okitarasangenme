"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "@/lib/attendance/theme-boot";

export type ThemePref = "system" | "light" | "dark";

const listeners = new Set<() => void>();

function read(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, read, () => "system");
}

export function setThemePref(p: ThemePref) {
  try {
    if (p === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, p);
  } catch {}
  const el = document.documentElement;
  if (p === "system") delete el.dataset.theme;
  else el.dataset.theme = p;
  listeners.forEach((l) => l());
}

const OPTIONS: { key: ThemePref; label: string; icon: string }[] = [
  { key: "system", label: "自動", icon: "M4 5 H20 V15 H4 Z M9 19 H15 M12 15 V19" },
  { key: "light", label: "ライト", icon: "M12 7 A5 5 0 1 0 12 17 A5 5 0 1 0 12 7 Z M12 2 V4 M12 20 V22 M2 12 H4 M20 12 H22 M4.9 4.9 L6.3 6.3 M17.7 17.7 L19.1 19.1 M4.9 19.1 L6.3 17.7 M17.7 6.3 L19.1 4.9" },
  { key: "dark", label: "ダーク", icon: "M20 14.5 A8 8 0 1 1 9.5 4 A6.5 6.5 0 0 0 20 14.5 Z" },
];

function ThemeIcon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

// ヘッダー右上：押すたびに 自動 → ライト → ダーク と切りかえ
export function ThemeButton() {
  const pref = useThemePref();
  const i = OPTIONS.findIndex((o) => o.key === pref);
  const cur = OPTIONS[i];
  const next = OPTIONS[(i + 1) % OPTIONS.length];
  return (
    <button
      type="button"
      onClick={() => setThemePref(next.key)}
      className="flex items-center gap-1 rounded-full border border-line bg-panel/80 px-2.5 py-1.5 text-[10px] font-bold text-mute backdrop-blur transition hover:text-fg"
      aria-label={`表示モード：${cur.label}（押すと${next.label}）`}
    >
      <ThemeIcon d={cur.icon} />
      {cur.label}
    </button>
  );
}

// 設定画面用：3つから選ぶ
export function ThemeSelector() {
  const pref = useThemePref();
  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-ink/60 p-1">
      {OPTIONS.map((o) => {
        const on = pref === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={on}
            onClick={() => setThemePref(o.key)}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-bold transition ${on ? "bg-neon text-ink" : "text-mute"}`}
          >
            <ThemeIcon d={o.icon} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
