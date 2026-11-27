import type { Mood, Stage } from "@/lib/attendance/calc";
import { normalizeSpecies, speciesInfo, type SpeciesId } from "@/lib/attendance/species";

type Grown = Exclude<Stage, "egg">;

const INK = "#05050a";
const SCALE: Record<Grown, number> = { baby: 0.72, kid: 0.86, adult: 1 };
const MIRROR = "translate(200 0) scale(-1 1)";

const ARM = "M50 118 L30 142 L40 152 L60 132 Z";
const FOOT = "M64 164 L60 178 L92 178 L90 164 Z";

function Pair({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

/* ---------------- 目・口 ---------------- */

function Eyes({ color, mood }: { color: string; mood: Mood }) {
  const eye = mood === "sad" ? "M70 107 L91 109 L89 113 L72 112 Z" : "M68 101 L92 106 L89 113 L71 111 Z";
  const brow = mood === "sad" ? "M68 99 L90 93" : "M64 94 L92 101";
  return (
    <g>
      <Pair>
        <path d={brow} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d={eye} fill={color} />
        {mood !== "sad" && <circle cx={84} cy={107} r={1.8} fill="#fff" />}
      </Pair>
      {mood === "sad" && <path d="M146 74 Q140 86 146 90 Q152 86 146 74 Z" fill="#7dd3fc" />}
    </g>
  );
}

function Mouth({ mood, dy = 0 }: { mood: Mood; dy?: number }) {
  return (
    <g transform={`translate(0 ${dy})`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round">
      {mood === "happy" && (
        <>
          <path d="M88 128 Q100 134 112 125" />
          <path d="M96 131 L99 137 L101.5 131.5 Z" fill="#fff" strokeWidth={1.5} />
        </>
      )}
      {mood === "normal" && <path d="M92 130 L108 130" />}
      {mood === "sad" && <path d="M90 133 Q100 127 110 133" />}
    </g>
  );
}

/* ---------------- コア（たまご） ---------------- */

function Core({ accent, level }: { accent: string; level: number }) {
  return (
    <g>
      <path
        d="M100 44 C136 44 156 92 156 122 C156 156 132 178 100 178 C68 178 44 156 44 122 C44 92 64 44 100 44 Z"
        fill="#14141d"
        stroke={accent}
        strokeWidth={3}
      />
      <path d="M100 44 L82 100 L100 178 M100 44 L122 104 L100 178 M44 122 L82 100 L122 104 L156 122" stroke={accent} strokeOpacity={0.3} strokeWidth={2} fill="none" />
      {level >= 2 ? (
        <>
          <polyline points="64,92 78,84 88,94 102,80 114,92 126,82 138,90" fill="none" stroke={accent} strokeWidth={3.5} strokeLinejoin="round" />
          <Pair>
            <path d="M74 120 L94 126 L77 129 Z" fill={accent} className="animate-glow" />
          </Pair>
        </>
      ) : (
        <circle cx={100} cy={118} r={16} fill={accent} opacity={0.35} className="animate-glow" />
      )}
    </g>
  );
}

/* ---------------- 竜 ---------------- */

const RYU = {
  baby: { body: "#86263a", dark: "#3a0a14" },
  kid: { body: "#6c1c2e", dark: "#2c0710" },
  adult: { body: "#55142a", dark: "#1f040b" },
};
const RYU_WING = "M58 110 L12 52 L22 90 L2 94 L26 112 L8 126 L50 126 Z";

function Ryu({ stage, mood, accent }: { stage: Grown; mood: Mood; accent: string }) {
  const c = RYU[stage];
  const horn = stage === "adult" ? "M70 70 L44 16 L88 58 Z" : stage === "kid" ? "M72 68 L56 32 L86 60 Z" : "M74 64 L66 44 L84 58 Z";
  const wingT = stage === "kid" ? "translate(58 110) scale(0.7) translate(-58 -110)" : "";
  return (
    <>
      {stage !== "baby" && (
        <Pair>
          <g transform={wingT}>
            <path d={RYU_WING} fill={c.dark} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            <path d="M54 112 L16 60 M50 118 L10 100 M50 122 L14 124" stroke={accent} strokeOpacity={0.6} strokeWidth={2} />
          </g>
        </Pair>
      )}
      <path d="M140 162 C176 170 192 150 188 126" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d="M140 162 C176 170 192 150 188 126" fill="none" stroke={c.body} strokeWidth={12} strokeLinecap="round" />
      <path d="M180 130 L196 106 L199 134 Z" fill={accent} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <Pair>
        <path d={horn} fill="#ddd6c8" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        {stage !== "baby" && <path d={ARM} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
        <path d={FOOT} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </Pair>
      <path d="M50 150 L44 104 L60 68 L100 54 L140 68 L156 104 L150 150 L130 172 L70 172 Z" fill={c.body} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M78 138 L122 138 L114 162 L86 162 Z" fill="#c29a3a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M81 146 L119 146 M84 154 L116 154" stroke={INK} strokeOpacity={0.45} strokeWidth={2} />
      {stage === "adult" && <path d="M100 60 L93 78 L100 74 L107 78 Z" fill={accent} />}
      <Eyes color="#ffd23f" mood={mood} />
      <Mouth mood={mood} />
    </>
  );
}

/* ---------------- 狼 ---------------- */

const OKAMI = {
  baby: { body: "#606a80", light: "#ccd5e6" },
  kid: { body: "#4a5369", light: "#b6c1d6" },
  adult: { body: "#353d51", light: "#a2aec6" },
};

function Okami({ stage, mood, accent }: { stage: Grown; mood: Mood; accent: string }) {
  const c = OKAMI[stage];
  const scarf = "#0e7490";
  return (
    <>
      <path
        d="M138 156 L170 150 L160 142 L186 132 L172 124 L192 104 L166 110 L170 94 L150 118 L136 138 Z"
        fill={c.body}
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      {stage !== "baby" && (
        <path d="M132 154 L178 148 L168 160 L182 172 L128 166 Z" fill={scarf} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      )}
      <Pair>
        <path d="M54 96 L52 28 L92 64 Z" fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M60 84 L60 46 L82 66 Z" fill="#1b2030" />
        {stage !== "baby" && <path d={ARM} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
        <path d={FOOT} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </Pair>
      <path
        d="M48 150 L40 116 L50 118 L44 96 L62 66 L100 56 L138 66 L156 96 L150 118 L160 116 L152 150 L130 172 L70 172 Z"
        fill={c.body}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <path d="M74 118 L100 152 L126 118 L112 126 L100 122 L88 126 Z" fill={c.light} />
      <path d="M80 152 L88 164 L94 154 L100 168 L106 154 L112 164 L120 152 Z" fill={c.light} />
      <path d="M94 121 L106 121 L100 128 Z" fill={INK} />
      {stage !== "baby" && <path d="M54 140 Q100 160 146 140 L148 152 Q100 172 52 152 Z" fill={scarf} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
      {stage === "adult" && (
        <>
          <path d="M100 62 L94 72 L100 82 L106 72 Z" fill={accent} />
          <path d="M122 90 L132 118" stroke={c.light} strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      <Eyes color={accent} mood={mood} />
      <Mouth mood={mood} dy={6} />
    </>
  );
}

/* ---------------- メカ ---------------- */

const MECHA = {
  baby: { body: "#9098a8", dark: "#4b5263" },
  kid: { body: "#737b8c", dark: "#3a404e" },
  adult: { body: "#596070", dark: "#2b303b" },
};

function Mecha({ stage, mood, accent }: { stage: Grown; mood: Mood; accent: string }) {
  const c = MECHA[stage];
  return (
    <>
      {stage === "baby" && (
        <>
          <line x1={100} y1={58} x2={100} y2={36} stroke={INK} strokeWidth={4} />
          <circle cx={100} cy={34} r={6} fill={accent} stroke={INK} strokeWidth={3} />
        </>
      )}
      {stage === "kid" && (
        <Pair>
          <line x1={78} y1={60} x2={64} y2={32} stroke={INK} strokeWidth={4} />
          <circle cx={63} cy={30} r={5.5} fill={accent} stroke={INK} strokeWidth={3} />
        </Pair>
      )}
      {stage === "adult" && (
        <>
          <path d="M100 64 L54 26 L64 24 L100 50 L136 24 L146 26 Z" fill="#ffc83d" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <circle cx={100} cy={60} r={6} fill={accent} stroke={INK} strokeWidth={3} />
        </>
      )}
      <Pair>
        <rect x={38} y={116} width={16} height={36} rx={5} fill={c.dark} stroke={INK} strokeWidth={3.5} />
        {stage === "adult" && <path d="M32 106 L60 102 L62 124 L34 128 Z" fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
        <rect x={70} y={158} width={22} height={20} rx={4} fill={c.dark} stroke={INK} strokeWidth={3.5} />
      </Pair>
      <rect x={46} y={58} width={108} height={104} rx={24} fill={c.body} stroke={INK} strokeWidth={4} />
      <Pair>
        <circle cx={46} cy={104} r={8} fill={c.dark} stroke={INK} strokeWidth={3} />
      </Pair>
      <rect x={58} y={88} width={84} height={32} rx={16} fill={INK} />
      {mood === "happy" && (
        <Pair>
          <path d="M70 110 L79 100 L88 110" fill="none" stroke={accent} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
        </Pair>
      )}
      {mood === "normal" && (
        <Pair>
          <rect x={70} y={98} width={18} height={11} rx={3} fill={accent} />
        </Pair>
      )}
      {mood === "sad" && (
        <>
          <Pair>
            <rect x={70} y={104} width={18} height={5} rx={2} fill={accent} />
          </Pair>
          <path d="M146 74 Q140 86 146 90 Q152 86 146 74 Z" fill="#7dd3fc" />
        </>
      )}
      <g stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.5}>
        <line x1={64} y1={132} x2={80} y2={132} />
        <line x1={120} y1={132} x2={136} y2={132} />
      </g>
      {stage !== "baby" && (
        <Pair>
          <path d="M56 140 L76 140" stroke={accent} strokeWidth={3} strokeLinecap="round" />
        </Pair>
      )}
      <circle cx={100} cy={142} r={10} fill={INK} />
      <circle cx={100} cy={142} r={6.5} fill={accent} className="animate-glow" />
    </>
  );
}

/* ---------------- 鳳（フェニックス） ---------------- */

const PHOENIX = {
  baby: { body: "#ff7a1a", wing: "#ffb020" },
  kid: { body: "#e8461e", wing: "#ff8a00" },
  adult: { body: "#b3121f", wing: "#ff5a00" },
};
const FLAME = "M100 64 C88 52 90 36 100 18 C103 34 112 40 110 52 C116 48 116 40 114 34 C123 46 121 60 100 64 Z";
const P_WING = "M56 104 L8 86 L22 106 L2 116 L26 124 L10 138 L52 136 Z";

function Flame({ transform }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path d={FLAME} fill="#ff5a00" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={FLAME} fill="#ffd23f" transform="translate(100 64) scale(0.5) translate(-100 -64)" />
    </g>
  );
}

function Phoenix({ stage, mood }: { stage: Grown; mood: Mood }) {
  const c = PHOENIX[stage];
  const wingT = stage === "kid" ? "translate(56 110) scale(0.78) translate(-56 -110)" : "";
  return (
    <>
      {stage !== "baby" && (
        <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <path d="M138 150 C170 150 188 128 194 100 C180 116 172 114 168 104 C166 122 152 132 138 136 Z" fill="#ff5a00" />
          <path d="M142 146 C164 146 176 132 182 116 C172 124 166 122 162 116 C160 128 152 134 142 138 Z" fill="#ffd23f" stroke="none" />
        </g>
      )}
      {stage === "baby" && <Flame transform="translate(100 64) scale(0.6) translate(-100 -64)" />}
      {stage === "kid" && <Flame />}
      {stage === "adult" && (
        <>
          <Flame transform="rotate(-24 100 64)" />
          <Flame transform="rotate(24 100 64)" />
          <Flame />
        </>
      )}
      <Pair>
        {stage === "baby" ? (
          <ellipse cx={44} cy={124} rx={13} ry={22} fill={c.wing} stroke={INK} strokeWidth={3.5} transform="rotate(20 44 124)" />
        ) : (
          <g transform={wingT}>
            <path d={P_WING} fill={c.wing} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            <path d="M50 110 L16 94 M48 120 L12 118 M48 128 L20 134" stroke="#ffd23f" strokeWidth={2} />
          </g>
        )}
        <path d="M80 166 L72 180 L86 176 L90 166 Z" fill="#ffd23f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      </Pair>
      <path d="M100 54 C134 54 158 82 158 118 C158 150 136 172 100 172 C64 172 42 150 42 118 C42 82 66 54 100 54 Z" fill={c.body} stroke={INK} strokeWidth={4} />
      <path d="M78 136 L89 146 L100 136 L111 146 L122 136 L116 162 L84 162 Z" fill={c.wing} />
      {stage === "adult" && (
        <Pair>
          <path d="M60 100 L42 94 L56 108 Z" fill="#ffd23f" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </Pair>
      )}
      <Eyes color="#ffe066" mood={mood} />
      <path d="M91 117 L109 117 L100 132 Z" fill="#ffd23f" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </>
  );
}

/* ---------------- 影（シノビ） ---------------- */

const SHINOBI = {
  baby: { body: "#34343f" },
  kid: { body: "#292933" },
  adult: { body: "#1f1f28" },
};

function Shinobi({ stage, mood, accent }: { stage: Grown; mood: Mood; accent: string }) {
  const c = SHINOBI[stage];
  const scarf = "#7c3aed";
  return (
    <>
      {stage === "adult" && (
        <g transform="rotate(32 140 70)">
          <rect x={134} y={14} width={10} height={64} rx={3} fill="#2e2e3a" stroke={INK} strokeWidth={3} />
          <rect x={128} y={74} width={22} height={6} rx={2} fill="#c29a3a" stroke={INK} strokeWidth={2.5} />
        </g>
      )}
      {stage !== "baby" && (
        <>
          <path d="M122 146 L180 128 L172 142 L192 150 L126 160 Z" fill={scarf} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          {stage === "adult" && <path d="M120 152 L172 168 L158 174 L118 162 Z" fill={scarf} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
        </>
      )}
      <path d="M84 58 L100 38 L116 58 Z" fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <Pair>
        {stage !== "baby" && <path d={ARM} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
        <path d={FOOT} fill={c.body} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </Pair>
      <path d="M48 150 L46 104 C46 70 70 52 100 52 C130 52 154 70 154 104 L152 150 L130 172 L70 172 Z" fill={c.body} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M62 92 Q100 84 138 92 L136 120 Q100 126 64 120 Z" fill="#d6c3ad" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {stage !== "baby" && (
        <>
          <path d="M48 84 Q100 72 152 84 L152 92 Q100 80 48 92 Z" fill={scarf} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M54 136 Q100 152 146 136 L148 148 Q100 164 52 148 Z" fill={scarf} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </>
      )}
      {stage === "adult" && <path d="M50 88 L24 78 L30 94 Z" fill={scarf} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
      <Eyes color={accent} mood={mood} />
    </>
  );
}

/* ---------------- 本体 ---------------- */

export default function Character({
  species,
  stage,
  level,
  mood,
  animate = true,
}: {
  species?: SpeciesId | string;
  stage: Stage;
  level: number;
  mood: Mood;
  animate?: boolean;
}) {
  const id = normalizeSpecies(species);
  const { accent } = speciesInfo(id);
  const anim = !animate ? "" : mood === "sad" ? "animate-slump" : id === "phoenix" && stage !== "egg" ? "animate-hover" : "animate-idle";
  const p = { stage: stage as Grown, mood, accent };

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="img" aria-label="育成キャラクター">
      <ellipse cx={100} cy={186} rx={52} ry={7} fill={accent} opacity={0.18} />
      <g
        className={`${anim} [transform-box:fill-box] [transform-origin:50%_100%]`}
        style={{ filter: `drop-shadow(0 0 ${mood === "happy" ? 10 : 6}px ${accent}${mood === "sad" ? "33" : "77"})` }}
      >
        {stage === "egg" ? (
          <Core accent={accent} level={level} />
        ) : (
          <g transform={`translate(100 176) scale(${SCALE[stage]}) translate(-100 -176)`}>
            {id === "ryu" && <Ryu {...p} />}
            {id === "okami" && <Okami {...p} />}
            {id === "mecha" && <Mecha {...p} />}
            {id === "phoenix" && <Phoenix {...p} />}
            {id === "shinobi" && <Shinobi {...p} />}
          </g>
        )}
      </g>
    </svg>
  );
}
