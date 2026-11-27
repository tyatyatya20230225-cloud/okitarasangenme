import type { Mood, Stage } from "@/lib/attendance/calc";

const BODY: Record<Exclude<Stage, "egg">, { fill: string; belly: string; scale: number }> = {
  baby: { fill: "#ffd76e", belly: "#fff1c4", scale: 0.72 },
  kid: { fill: "#8fdc8a", belly: "#dff7d6", scale: 0.86 },
  adult: { fill: "#8fa8ff", belly: "#e2e8ff", scale: 1 },
};

const LINE = "#3b2f4a";

function Face({ mood }: { mood: Mood }) {
  return (
    <g>
      {/* まゆ */}
      {mood === "sad" && (
        <g stroke={LINE} strokeWidth={3} strokeLinecap="round">
          <line x1={72} y1={92} x2={86} y2={96} />
          <line x1={128} y1={92} x2={114} y2={96} />
        </g>
      )}
      {/* 目 */}
      {mood === "happy" ? (
        <g stroke={LINE} strokeWidth={4} strokeLinecap="round" fill="none">
          <path d="M72 108 Q80 98 88 108" />
          <path d="M112 108 Q120 98 128 108" />
        </g>
      ) : (
        <g>
          <circle cx={80} cy={106} r={7} fill={LINE} />
          <circle cx={120} cy={106} r={7} fill={LINE} />
          <circle cx={82.5} cy={103.5} r={2.4} fill="#fff" />
          <circle cx={122.5} cy={103.5} r={2.4} fill="#fff" />
        </g>
      )}
      {/* ほっぺ */}
      <ellipse cx={66} cy={122} rx={9} ry={5} fill="#ff9fb3" opacity={0.7} />
      <ellipse cx={134} cy={122} rx={9} ry={5} fill="#ff9fb3" opacity={0.7} />
      {/* 口 */}
      {mood === "happy" && <path d="M88 122 Q100 140 112 122 Z" fill="#e2566f" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />}
      {mood === "normal" && <path d="M90 124 Q100 132 110 124" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />}
      {mood === "sad" && (
        <>
          <path d="M90 132 Q100 122 110 132" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
          <path d="M84 116 Q80 126 84 130 Q88 126 84 116 Z" fill="#7cc6ff" />
        </>
      )}
    </g>
  );
}

function Egg({ level, mood }: { level: number; mood: Mood }) {
  return (
    <g>
      <ellipse cx={100} cy={112} rx={54} ry={66} fill="#fff8e8" stroke={LINE} strokeWidth={4} />
      <circle cx={78} cy={78} r={8} fill="#ffcf7a" />
      <circle cx={126} cy={92} r={11} fill="#ffb3c7" />
      <circle cx={86} cy={150} r={10} fill="#9fd8ff" />
      <circle cx={130} cy={144} r={6} fill="#ffcf7a" />
      {level >= 2 && (
        <>
          <polyline points="50,108 64,98 76,110 90,96 104,110 118,96 132,110 150,100" fill="none" stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
          <circle cx={86} cy={120} r={5} fill={LINE} />
          <circle cx={114} cy={120} r={5} fill={LINE} />
          {mood === "sad" && <path d="M138 70 Q133 80 138 84 Q143 80 138 70 Z" fill="#7cc6ff" />}
        </>
      )}
    </g>
  );
}

function Creature({ stage, mood }: { stage: Exclude<Stage, "egg">; mood: Mood }) {
  const c = BODY[stage];
  return (
    <g transform={`translate(100 176) scale(${c.scale}) translate(-100 -176)`}>
      {/* 手 */}
      {stage !== "baby" && (
        <>
          <ellipse cx={40} cy={130} rx={12} ry={18} fill={c.fill} stroke={LINE} strokeWidth={4} transform="rotate(25 40 130)" />
          <ellipse cx={160} cy={130} rx={12} ry={18} fill={c.fill} stroke={LINE} strokeWidth={4} transform="rotate(-25 160 130)" />
        </>
      )}
      {/* 足 */}
      <ellipse cx={76} cy={172} rx={16} ry={9} fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={124} cy={172} rx={16} ry={9} fill={c.fill} stroke={LINE} strokeWidth={4} />
      {/* からだ */}
      <path d="M38 140 C38 80 66 52 100 52 C134 52 162 80 162 140 C162 176 38 176 38 140 Z" fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={100} cy={146} rx={36} ry={20} fill={c.belly} />
      {/* 頭のかざり */}
      {stage === "baby" && <path d="M100 52 C96 40 108 36 106 46" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />}
      {stage === "kid" && (
        <g stroke={LINE} strokeWidth={3.5} strokeLinejoin="round">
          <line x1={100} y1={52} x2={100} y2={34} />
          <path d="M100 38 C88 26 76 32 78 38 C84 44 94 42 100 38 Z" fill="#5fbf5a" />
          <path d="M100 36 C110 22 124 28 122 34 C116 40 106 40 100 36 Z" fill="#5fbf5a" />
        </g>
      )}
      {stage === "adult" && (
        <path d="M74 58 L78 30 L90 46 L100 24 L110 46 L122 30 L126 58 Z" fill="#ffd34d" stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
      )}
      <Face mood={mood} />
    </g>
  );
}

export default function Character({ stage, level, mood }: { stage: Stage; level: number; mood: Mood }) {
  const anim = mood === "happy" ? "animate-hop" : mood === "sad" ? "animate-droop" : "animate-sway";
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label="育成キャラクター">
      <ellipse cx={100} cy={184} rx={56} ry={8} fill="#000" opacity={0.08} />
      <g className={`${anim} [transform-box:fill-box] [transform-origin:50%_100%]`}>
        {stage === "egg" ? <Egg level={level} mood={mood} /> : <Creature stage={stage} mood={mood} />}
      </g>
    </svg>
  );
}
