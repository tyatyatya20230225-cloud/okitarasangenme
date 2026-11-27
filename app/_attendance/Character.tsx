import type { Mood, Stage } from "@/lib/attendance/calc";
import type { SpeciesId } from "@/lib/attendance/species";

type Grown = Exclude<Stage, "egg">;

const LINE = "#3b2f4a";
const SCALE: Record<Grown, number> = { baby: 0.72, kid: 0.86, adult: 1 };
// もち・にゃんこ・ドラゴン共通のまるいからだ
const BLOB = "M38 140 C38 80 66 52 100 52 C134 52 162 80 162 140 C162 176 38 176 38 140 Z";
const MIRROR = "translate(200 0) scale(-1 1)";

/* ---------------- 顔 ---------------- */

function Face({ mood, mouth = "default" }: { mood: Mood; mouth?: "default" | "cat" | "beak" }) {
  return (
    <g>
      {mood === "sad" && (
        <g stroke={LINE} strokeWidth={3} strokeLinecap="round">
          <line x1={72} y1={92} x2={86} y2={96} />
          <line x1={128} y1={92} x2={114} y2={96} />
        </g>
      )}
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
      <ellipse cx={66} cy={122} rx={9} ry={5} fill="#ff9fb3" opacity={0.7} />
      <ellipse cx={134} cy={122} rx={9} ry={5} fill="#ff9fb3" opacity={0.7} />

      {mouth === "beak" ? (
        <path d="M90 117 L100 111 L110 117 L100 129 Z" fill="#ff9f43" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      ) : mood === "happy" ? (
        <path d="M88 122 Q100 140 112 122 Z" fill="#e2566f" stroke={LINE} strokeWidth={3} strokeLinejoin="round" />
      ) : mood === "normal" ? (
        mouth === "cat" ? (
          <path d="M89 123 Q94.5 130 100 123 Q105.5 130 111 123" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        ) : (
          <path d="M90 124 Q100 132 110 124" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
        )
      ) : (
        <path d="M90 132 Q100 122 110 132" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
      )}
      {mood === "sad" && <path d="M84 116 Q80 126 84 130 Q88 126 84 116 Z" fill="#7cc6ff" />}
    </g>
  );
}

/* ---------------- たまご ---------------- */

const EGG: Record<SpeciesId, { shell: string; spots: [string, string, string, string] }> = {
  mochi: { shell: "#fff8e8", spots: ["#ffcf7a", "#ffb3c7", "#9fd8ff", "#ffcf7a"] },
  neko: { shell: "#fff1e0", spots: ["#ffad66", "#c98a5a", "#ffad66", "#ffd1a1"] },
  piyo: { shell: "#fffbd6", spots: ["#ffe066", "#8fd3ff", "#ff8fab", "#ffe066"] },
  dragon: { shell: "#efe4ff", spots: ["#b388ff", "#ff8fab", "#8f6bff", "#ffd34d"] },
  obake: { shell: "#f4f6ff", spots: ["#c7d2fe", "#a5f3fc", "#ddd6fe", "#c7d2fe"] },
};

function Egg({ species, level, mood }: { species: SpeciesId; level: number; mood: Mood }) {
  const e = EGG[species];
  return (
    <g>
      <ellipse cx={100} cy={112} rx={54} ry={66} fill={e.shell} stroke={LINE} strokeWidth={4} />
      <circle cx={78} cy={78} r={8} fill={e.spots[0]} />
      <circle cx={126} cy={92} r={11} fill={e.spots[1]} />
      <circle cx={86} cy={150} r={10} fill={e.spots[2]} />
      <circle cx={130} cy={144} r={6} fill={e.spots[3]} />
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

/* ---------------- 共通パーツ ---------------- */

function Feet({ fill }: { fill: string }) {
  return (
    <>
      <ellipse cx={76} cy={172} rx={16} ry={9} fill={fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={124} cy={172} rx={16} ry={9} fill={fill} stroke={LINE} strokeWidth={4} />
    </>
  );
}

function Arms({ fill }: { fill: string }) {
  return (
    <>
      <ellipse cx={40} cy={130} rx={12} ry={18} fill={fill} stroke={LINE} strokeWidth={4} transform="rotate(25 40 130)" />
      <ellipse cx={160} cy={130} rx={12} ry={18} fill={fill} stroke={LINE} strokeWidth={4} transform="rotate(-25 160 130)" />
    </>
  );
}

// 輪郭つきの太い線（しっぽ用）
function Tube({ d, fill, width = 12 }: { d: string; fill: string; width?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={LINE} strokeWidth={width + 8} strokeLinecap="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={width} strokeLinecap="round" />
    </>
  );
}

function Crown() {
  return <path d="M74 58 L78 30 L90 46 L100 24 L110 46 L122 30 L126 58 Z" fill="#ffd34d" stroke={LINE} strokeWidth={4} strokeLinejoin="round" />;
}

/* ---------------- 🍡 もちもち ---------------- */

const MOCHI: Record<Grown, { fill: string; belly: string }> = {
  baby: { fill: "#ffd76e", belly: "#fff1c4" },
  kid: { fill: "#8fdc8a", belly: "#dff7d6" },
  adult: { fill: "#8fa8ff", belly: "#e2e8ff" },
};

function Mochi({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = MOCHI[stage];
  return (
    <>
      {stage !== "baby" && <Arms fill={c.fill} />}
      <Feet fill={c.fill} />
      <path d={BLOB} fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={100} cy={146} rx={36} ry={20} fill={c.belly} />
      {stage === "baby" && <path d="M100 52 C96 40 108 36 106 46" fill="none" stroke={LINE} strokeWidth={4} strokeLinecap="round" />}
      {stage === "kid" && (
        <g stroke={LINE} strokeWidth={3.5} strokeLinejoin="round">
          <line x1={100} y1={52} x2={100} y2={34} />
          <path d="M100 38 C88 26 76 32 78 38 C84 44 94 42 100 38 Z" fill="#5fbf5a" />
          <path d="M100 36 C110 22 124 28 122 34 C116 40 106 40 100 36 Z" fill="#5fbf5a" />
        </g>
      )}
      {stage === "adult" && <Crown />}
      <Face mood={mood} />
    </>
  );
}

/* ---------------- 🐱 にゃんこ ---------------- */

const NEKO: Record<Grown, { fill: string; belly: string; stripe: string }> = {
  baby: { fill: "#ffe0b8", belly: "#fff5e6", stripe: "#f0b780" },
  kid: { fill: "#ffb877", belly: "#ffe8cc", stripe: "#e08a48" },
  adult: { fill: "#ff9a52", belly: "#ffe3c4", stripe: "#d9662a" },
};

function Neko({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = NEKO[stage];
  const ear = (
    <>
      <path d="M50 96 L58 38 L98 62 Z" fill={c.fill} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
      <path d="M62 82 L65 54 L86 66 Z" fill="#ffb3c7" />
    </>
  );
  return (
    <>
      <Tube d="M148 160 C188 152 192 104 170 90" fill={c.fill} />
      {ear}
      <g transform={MIRROR}>{ear}</g>
      {stage !== "baby" && <Arms fill={c.fill} />}
      <Feet fill={c.fill} />
      <path d={BLOB} fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={100} cy={146} rx={36} ry={20} fill={c.belly} />
      {stage === "adult" && (
        <g stroke={c.stripe} strokeWidth={5} strokeLinecap="round">
          <line x1={100} y1={58} x2={100} y2={74} />
          <line x1={86} y1={61} x2={89} y2={74} />
          <line x1={114} y1={61} x2={111} y2={74} />
          <line x1={46} y1={118} x2={58} y2={120} />
          <line x1={154} y1={118} x2={142} y2={120} />
        </g>
      )}
      {stage !== "baby" && (
        <>
          <path d="M58 140 Q100 158 142 140" fill="none" stroke="#ef4f5f" strokeWidth={8} strokeLinecap="round" />
          <circle cx={100} cy={152} r={8} fill="#ffd34d" stroke={LINE} strokeWidth={3} />
          <line x1={100} y1={154} x2={100} y2={159} stroke={LINE} strokeWidth={2.5} />
        </>
      )}
      <g stroke={LINE} strokeWidth={2.5} strokeLinecap="round">
        <line x1={58} y1={116} x2={38} y2={112} />
        <line x1={58} y1={124} x2={38} y2={128} />
        <line x1={142} y1={116} x2={162} y2={112} />
        <line x1={142} y1={124} x2={162} y2={128} />
      </g>
      <Face mood={mood} mouth="cat" />
    </>
  );
}

/* ---------------- 🐤 ぴよぴよ ---------------- */

const PIYO: Record<Grown, { fill: string; wing: string; belly: string }> = {
  baby: { fill: "#ffe36e", wing: "#ffcc33", belly: "#fff6d0" },
  kid: { fill: "#8fd3ff", wing: "#4fb0ee", belly: "#e6f6ff" },
  adult: { fill: "#ff8fab", wing: "#ff5c86", belly: "#ffe3ea" },
};

const FEATHER = "M100 62 C90 44 96 30 100 22 C104 30 110 44 100 62 Z";

function Piyo({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = PIYO[stage];
  const crestFill = stage === "adult" ? "#ffd34d" : c.wing;
  return (
    <>
      {stage === "adult" && (
        <g fill="none" strokeLinecap="round">
          <Tube d="M146 150 C176 142 192 112 190 80" fill="#ffd34d" width={8} />
          <Tube d="M150 158 C184 156 198 130 198 104" fill="#7cd4ff" width={8} />
          <Tube d="M142 142 C164 126 174 96 168 70" fill="#b388ff" width={8} />
        </g>
      )}
      <g stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" fill={crestFill}>
        {stage !== "baby" && <path d={FEATHER} transform="rotate(-28 100 62)" />}
        {stage !== "baby" && <path d={FEATHER} transform="rotate(28 100 62)" />}
        <path d={FEATHER} transform={stage === "baby" ? "translate(100 62) scale(0.6) translate(-100 -62)" : undefined} />
      </g>
      <g fill="#ff9f43" stroke={LINE} strokeWidth={3.5}>
        <ellipse cx={82} cy={173} rx={11} ry={6} />
        <ellipse cx={118} cy={173} rx={11} ry={6} />
      </g>
      <ellipse cx={100} cy={116} rx={60} ry={58} fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={100} cy={146} rx={34} ry={20} fill={c.belly} />
      {[0, 1].map((i) => (
        <ellipse
          key={i}
          cx={44}
          cy={124}
          rx={stage === "adult" ? 17 : 13}
          ry={stage === "adult" ? 30 : 23}
          fill={c.wing}
          stroke={LINE}
          strokeWidth={4}
          transform={`${i ? MIRROR + " " : ""}rotate(18 44 124)`}
        />
      ))}
      <Face mood={mood} mouth="beak" />
    </>
  );
}

/* ---------------- 🐲 ドラゴン ---------------- */

const DRAGON: Record<Grown, { fill: string; dark: string; belly: string }> = {
  baby: { fill: "#d9c2ff", dark: "#b693f5", belly: "#fff0c9" },
  kid: { fill: "#b794ff", dark: "#8a63e8", belly: "#ffe8a8" },
  adult: { fill: "#8f6bff", dark: "#6542d9", belly: "#ffe08a" },
};

const WING = "M58 112 C38 90 22 72 8 66 C14 86 12 100 4 114 C18 110 28 114 32 126 C40 116 48 116 58 122 Z";

function Dragon({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = DRAGON[stage];
  const wing = <path d={WING} fill={c.dark} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />;
  const wingScale = stage === "kid" ? "translate(58 112) scale(0.7) translate(-58 -112)" : "";
  const horn =
    stage === "baby" ? (
      <circle cx={76} cy={60} r={8} fill={c.belly} stroke={LINE} strokeWidth={4} />
    ) : (
      <path d="M70 66 L62 32 L88 56 Z" fill={c.belly} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
    );
  return (
    <>
      {stage !== "baby" && (
        <>
          <g transform={wingScale}>{wing}</g>
          <g transform={MIRROR}>
            <g transform={wingScale}>{wing}</g>
          </g>
        </>
      )}
      <Tube d="M146 162 C176 170 188 154 186 136" fill={c.fill} />
      <path d="M178 138 L190 116 L198 140 Z" fill={c.dark} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      {horn}
      <g transform={MIRROR}>{horn}</g>
      {stage !== "baby" && <Arms fill={c.fill} />}
      <Feet fill={c.fill} />
      <path d={BLOB} fill={c.fill} stroke={LINE} strokeWidth={4} />
      <ellipse cx={100} cy={146} rx={36} ry={20} fill={c.belly} />
      {stage === "adult" && (
        <g stroke={c.dark} strokeWidth={2.5} fill="none" opacity={0.6}>
          <path d="M72 140 Q100 146 128 140" />
          <path d="M70 152 Q100 158 130 152" />
        </g>
      )}
      <Face mood={mood} />
    </>
  );
}

/* ---------------- 👻 おばけ ---------------- */

const OBAKE: Record<Grown, { fill: string }> = {
  baby: { fill: "#f7f8ff" },
  kid: { fill: "#e3ebff" },
  adult: { fill: "#d6f2ff" },
};

const GHOST =
  "M44 150 L44 106 C44 70 70 48 100 48 C130 48 156 70 156 106 L156 150 Q146.7 168 137.3 150 Q128 168 118.7 150 Q109.3 168 100 150 Q90.7 168 81.3 150 Q72 168 62.7 150 Q53.3 168 44 150 Z";

function Obake({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = OBAKE[stage];
  return (
    <>
      <ellipse cx={38} cy={118} rx={13} ry={8} fill={c.fill} stroke={LINE} strokeWidth={4} transform="rotate(-25 38 118)" />
      <ellipse cx={162} cy={118} rx={13} ry={8} fill={c.fill} stroke={LINE} strokeWidth={4} transform="rotate(25 162 118)" />
      <path d={GHOST} fill={c.fill} stroke={LINE} strokeWidth={4} strokeLinejoin="round" />
      {stage === "kid" && (
        <g stroke={LINE} strokeWidth={3} strokeLinejoin="round" fill="#ff6b8f">
          <path d="M100 144 L84 136 L84 152 Z" />
          <path d="M100 144 L116 136 L116 152 Z" />
          <circle cx={100} cy={144} r={4.5} />
        </g>
      )}
      {stage === "adult" && (
        <g stroke={LINE} strokeWidth={4} strokeLinejoin="round">
          <path d="M66 58 Q94 36 108 4 Q118 34 134 58 Z" fill="#7c5ce6" />
          <ellipse cx={100} cy={60} rx={50} ry={9} fill="#6c4cd6" />
          <path d="M106 26 l3 6 6 1 -4.5 4.5 1 6 -5.5 -3 -5.5 3 1 -6 -4.5 -4.5 6 -1 Z" fill="#ffd34d" strokeWidth={2} />
        </g>
      )}
      <Face mood={mood} />
    </>
  );
}

/* ---------------- 本体 ---------------- */

const CREATURE: Record<SpeciesId, (p: { stage: Grown; mood: Mood }) => React.ReactElement> = {
  mochi: Mochi,
  neko: Neko,
  piyo: Piyo,
  dragon: Dragon,
  obake: Obake,
};

export default function Character({
  species = "mochi",
  stage,
  level,
  mood,
  animate = true,
}: {
  species?: SpeciesId;
  stage: Stage;
  level: number;
  mood: Mood;
  animate?: boolean;
}) {
  const floating = species === "obake" && stage !== "egg";
  const anim = !animate ? "" : mood === "sad" ? "animate-droop" : floating ? "animate-float" : mood === "happy" ? "animate-hop" : "animate-sway";
  const Body = CREATURE[species] ?? Mochi;
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="img" aria-label="育成キャラクター">
      <ellipse cx={100} cy={186} rx={floating ? 36 : 56} ry={floating ? 6 : 8} fill="#000" opacity={0.08} />
      <g className={`${anim} [transform-box:fill-box] [transform-origin:50%_100%]`}>
        {stage === "egg" ? (
          <Egg species={species} level={level} mood={mood} />
        ) : (
          <g transform={`translate(100 176) scale(${SCALE[stage]}) translate(-100 -176)`}>
            <Body stage={stage} mood={mood} />
          </g>
        )}
      </g>
    </svg>
  );
}
