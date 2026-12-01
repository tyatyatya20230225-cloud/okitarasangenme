"use client";

import { useEffect, useState } from "react";

const WORD = "Attend";
const STEPS = ["起動中…", "データを読み込み中…", "時間割を確認中…", "準備完了"];
const MIN_MS = 2900; // 演出を見せる最低時間
const LEAVE_MS = 550;

// アプリ起動時の演出。読み込みが終わり、演出も終わったら消える（タップで飛ばせる）
export default function Splash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [minDone, setMinDone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [skip, setSkip] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = [
      setTimeout(() => setStep(1), reduced ? 0 : 500),
      setTimeout(() => setStep(2), reduced ? 0 : 1400),
      setTimeout(() => setMinDone(true), reduced ? 500 : MIN_MS),
    ];
    return () => t.forEach(clearTimeout);
  }, []);

  const finished = ready && (minDone || skip);

  useEffect(() => {
    if (!finished) return;
    const a = setTimeout(() => setLeaving(true), skip ? 0 : 250);
    const b = setTimeout(onDone, (skip ? 0 : 250) + LEAVE_MS);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [finished, skip, onDone]);

  const shown = finished ? 3 : step;
  const progress = [18, 52, 80, 100][shown];

  return (
    <div className={`splash font-body text-fg ${leaving ? "is-leaving" : ""}`} onClick={() => setSkip(true)} role="status" aria-label="出席管理アプリ Attend+ を起動しています">
      <div className="splash-grid" />
      <div className="splash-aura" />

      <div className="splash-logo">
        <span className="splash-burst" />
        <svg viewBox="0 0 120 120" className="h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="splash-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--neon)" />
              <stop offset="100%" stopColor="var(--violet)" />
            </linearGradient>
            <filter id="splash-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* 外側の回る目盛り */}
          <g className="splash-orbit">
            <circle cx="60" cy="60" r="58" fill="none" stroke="var(--neon)" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 7" />
            <circle cx="60" cy="2" r="2" fill="var(--neon)" />
          </g>
          <circle cx="60" cy="60" r="50" fill="none" stroke="var(--line)" strokeWidth="7" />
          <circle className="splash-ring" cx="60" cy="60" r="50" fill="none" stroke="url(#splash-g)" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 60 60)" filter="url(#splash-glow)" />
          <path className="splash-check" d="M38 61 L53 76 L83 45" fill="none" stroke="var(--fg)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <p className="splash-sub">出席管理アプリ</p>
      <h1 className="splash-title font-tech" aria-hidden>
        {WORD.split("").map((c, i) => (
          <span
            key={i}
            className="splash-char"
            style={{ animationDelay: `${1.35 + i * 0.08}s`, color: `color-mix(in oklab, var(--fg) ${100 - (i / (WORD.length - 1)) * 70}%, var(--violet))` }}
          >
            {c}
          </span>
        ))}
        <span className="splash-plus">+</span>
      </h1>

      <div className="splash-bar">
        <div className="splash-bar-track">
          <div className="splash-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-center font-tech text-[10px] tracking-widest text-mute">
          {STEPS[shown]}
          <span className="ml-2 text-neon">{progress}%</span>
        </p>
      </div>

      <p className="absolute bottom-[calc(24px+env(safe-area-inset-bottom))] text-[10px] text-mute/60">タップでスキップ</p>
    </div>
  );
}
