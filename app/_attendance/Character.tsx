import type { Mood, Stage } from "@/lib/attendance/calc";
import { normalizeSpecies, speciesInfo, type SpeciesId } from "@/lib/attendance/species";

type Grown = Exclude<Stage, "egg">;
type P = { stage: Grown; mood: Mood; accent: string };

const INK = "#05050a";
const SKIN = "#f3c9a7";
const SCALE: Record<Grown, number> = { baby: 0.72, kid: 0.86, adult: 1 };
const MIRROR = "translate(200 0) scale(-1 1)";

function Pair({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <g transform={MIRROR}>{children}</g>
    </>
  );
}

/* ================= 共通パーツ（ちびキャラの体） ================= */

const FACE = "M60 96 C60 70 78 56 100 56 C122 56 140 70 140 96 C140 118 124 134 100 134 C76 134 60 118 60 96 Z";

function Head() {
  return (
    <>
      <Pair>
        <ellipse cx={61} cy={102} rx={6} ry={9} fill={SKIN} stroke={INK} strokeWidth={3} />
      </Pair>
      <rect x={92} y={126} width={16} height={12} fill={SKIN} stroke={INK} strokeWidth={3} />
      <path d={FACE} fill={SKIN} stroke={INK} strokeWidth={3.5} />
    </>
  );
}

function Eyes({ mood, accent, brow }: { mood: Mood; accent: string; brow: string }) {
  return (
    <>
      <Pair>
        {mood === "happy" ? (
          <path d="M75 104 Q84 96 93 104" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        ) : (
          <>
            <path d={mood === "sad" ? "M75 101 Q84 98 93 101" : "M74 99 Q84 93 94 99"} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            <ellipse cx={84} cy={105} rx={mood === "sad" ? 4.5 : 5} ry={mood === "sad" ? 5 : 6} fill={INK} />
            <ellipse cx={84} cy={106} rx={2.5} ry={3.2} fill={accent} />
            <circle cx={82} cy={102.5} r={1.6} fill="#fff" />
          </>
        )}
        <path d={mood === "sad" ? "M75 91 L92 86" : "M74 90 L93 92"} stroke={brow} strokeWidth={3.5} strokeLinecap="round" />
      </Pair>
      {mood === "sad" && <path d="M138 70 Q132 82 138 86 Q144 82 138 70 Z" fill="#7dd3fc" stroke={INK} strokeWidth={1.5} />}
    </>
  );
}

type MouthType = "smile" | "grin" | "o";

function Mouth({ mood, type = "smile" }: { mood: Mood; type?: MouthType }) {
  if (mood === "sad") return <path d="M94 122 Q100 118 106 122" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
  if (type === "grin" || mood === "happy")
    return (
      <>
        <path d="M89 116 Q100 130 111 116 Z" fill="#8a2a3a" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        {type === "grin" && <path d="M91 117 L109 117 L107.5 121 L92.5 121 Z" fill="#fff" />}
      </>
    );
  if (type === "o") return <ellipse cx={100} cy={120} rx={3.5} ry={4.5} fill="#5a1d2a" stroke={INK} strokeWidth={2} />;
  return <path d="M94 119 Q100 123 106 119" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
}

// 下ろした腕（左側。右側は鏡に映して使う）
function ArmDown({ top, hands }: { top: string; hands: string }) {
  return (
    <>
      <path d="M72 141 L57 162 L66 168 L79 152 Z" fill={top} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={60} cy={167} r={5.5} fill={hands} stroke={INK} strokeWidth={2.5} />
    </>
  );
}

// 胴体・腕・足（top=上着の色）。rightArm=false のときは右腕を描かない（ポーズ用の腕を別に描く）
function Body({ top, pants, shoes = "#e9e9ee", hands = SKIN, rightArm = true }: { top: string; pants: string; shoes?: string; hands?: string; rightArm?: boolean }) {
  return (
    <>
      <Pair>
        <rect x={80} y={162} width={17} height={11} fill={pants} stroke={INK} strokeWidth={3} />
        <ellipse cx={88} cy={176} rx={12} ry={5} fill={shoes} stroke={INK} strokeWidth={3} />
      </Pair>
      <ArmDown top={top} hands={hands} />
      {rightArm && (
        <g transform={MIRROR}>
          <ArmDown top={top} hands={hands} />
        </g>
      )}
      <path d="M70 140 Q100 130 130 140 L134 166 L66 166 Z" fill={top} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    </>
  );
}

function Cape({ fill, edge }: { fill: string; edge: string }) {
  return (
    <>
      <path d="M68 138 L44 182 L156 182 L132 138 Z" fill={fill} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M50 176 L150 176" stroke={edge} strokeWidth={2.5} />
    </>
  );
}

const BOLT = "M10 0 L0 16 L7 16 L2 30 L18 12 L10 12 L15 0 Z";

function Bolt({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return <path d={BOLT} transform={`translate(${x} ${y}) scale(${s})`} fill={fill} stroke={INK} strokeWidth={2 / s} strokeLinejoin="round" />;
}

function Dagger({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) ${flip ? "scale(-1 1)" : ""}`}>
      <path d="M0 0 L14 -24 L17 -21 L4 3 Z" fill="#dfe5ec" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <path d="M-3 -2 L7 4" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
}

/* ================= まさと：金髪ボブ × 黒パーカー ================= */

function Masato({ stage, mood, accent }: P) {
  const hair = "#e3a24a";
  const top = "#1b1b21";
  return (
    <>
      {stage === "adult" && <Cape fill="#3a0d1a" edge={accent} />}
      <path d="M56 112 C48 66 72 44 100 44 C130 44 154 66 146 114 L138 124 L134 98 L66 98 L62 124 Z" fill={hair} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M80 132 Q100 144 120 132 L124 140 Q100 152 76 140 Z" fill={top} stroke={INK} strokeWidth={3} />
      <Body top={top} pants="#9aa0a8" rightArm={mood !== "happy"} />
      <path d="M100 140 L100 166" stroke="#c9c9d2" strokeWidth={1.5} />
      {stage !== "baby" && <path d="M82 134 Q100 144 118 134 L116 142 Q100 152 84 142 Z" fill={accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
      {stage === "adult" && (
        <Pair>
          <path d="M64 138 L80 134 L82 146 L62 150 Z" fill="#2c2c36" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </Pair>
      )}
      <Head />
      <Eyes mood={mood} accent={accent} brow="#7a5530" />
      <Mouth mood={mood} />
      {/* サイドに流した前髪 */}
      <path d="M56 104 C56 66 80 50 104 50 C128 50 146 66 144 100 C136 86 124 78 110 74 C102 88 84 96 66 96 C62 98 58 100 56 104 Z" fill={hair} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M74 58 C86 48 116 48 128 58 C116 54 86 54 74 58 Z" fill="#7a5530" />
      <path d="M106 54 C102 68 92 80 78 90 M120 60 C114 70 110 74 104 76" fill="none" stroke="#b97a2e" strokeWidth={2} strokeLinecap="round" />
      {stage === "adult" && <path d="M126 62 C120 72 114 76 108 78" fill="none" stroke={accent} strokeWidth={2.5} strokeLinecap="round" />}
      {/* 右手の短剣（ピースしている時は持たない） */}
      {stage !== "baby" && mood !== "happy" && <Dagger x={138} y={166} />}
      {stage === "adult" && <Dagger x={62} y={166} flip />}
      {/* うれしい時は右腕を上げてピース */}
      {mood === "happy" && (
        <path d="M126 143 L136 139 L143 121 L131 117 Z" fill={top} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      )}
      {mood === "happy" && (
        <path
          d="M132 118 L130 102 L134 101 L136 112 L138 98 L142 99 L140 114 Q142 120 136 122 Q131 123 132 118 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}
    </>
  );
}

/* ================= 金こう：天然パーマ × グレーパーカー ================= */

const CURLS: [number, number, number][] = [
  [62, 76, 15],
  [76, 58, 16],
  [96, 49, 18],
  [116, 53, 17],
  [134, 68, 16],
  [143, 90, 12],
  [57, 94, 12],
  [100, 64, 16],
];
const FRONT_CURLS: [number, number, number][] = [
  [72, 82, 10],
  [89, 75, 11],
  [108, 74, 11],
  [127, 81, 10],
];

function Curls({ list, fill }: { list: [number, number, number][]; fill: string }) {
  return (
    <>
      {list.map(([x, y, r], i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={3.5} />
      ))}
      {list.map(([x, y, r], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={r - 2.5} fill={fill} />
      ))}
    </>
  );
}

function Kinkou({ stage, mood, accent }: P) {
  const hair = "#3f2a1c";
  const top = "#aab0b8";
  const robe = "#2b2350";
  return (
    <>
      {stage === "adult" && (
        <g stroke={accent} fill="none" opacity={0.7}>
          <circle cx={100} cy={84} r={60} strokeWidth={2} strokeDasharray="4 7" />
          <circle cx={100} cy={84} r={52} strokeWidth={1} />
        </g>
      )}
      <Curls list={CURLS} fill={hair} />
      <Body top={top} pants="#9aa0a8" rightArm={mood !== "sad"} />
      <path d="M90 134 L100 150 L110 134 Z" fill="#16161b" />
      <path d="M100 150 L100 166" stroke="#7d838c" strokeWidth={1.5} />
      <path d="M86 134 Q90 152 100 160 Q110 152 114 134" fill="none" stroke={INK} strokeWidth={1.5} />
      {stage === "adult" && (
        <Pair>
          <path d="M70 140 L62 178 L90 178 L93 140 Z" fill={robe} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M66 176 L88 176 M91 142 L88 176" stroke={accent} strokeWidth={2} />
        </Pair>
      )}
      <Head />
      <Eyes mood={mood} accent={accent} brow={hair} />
      <Mouth mood={mood} />
      <Curls list={FRONT_CURLS} fill={hair} />
      <g fill="none" stroke="#8a5a34" strokeWidth={2} strokeLinecap="round">
        <path d="M88 52 q6 -5 11 1" />
        <path d="M70 66 q5 -5 10 0" />
        <path d="M120 58 q5 -4 9 1" />
        <path d="M100 72 q4 -4 8 0" />
      </g>
      {/* 魔導書 */}
      {stage !== "baby" && (
        <g>
          <path d="M36 144 L58 136 L62 158 L40 166 Z" fill={robe} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M42 150 L56 145 M44 156 L58 151" stroke={accent} strokeWidth={2} />
          {stage === "adult" && <circle cx={49} cy={151} r={14} fill={accent} fillOpacity={0.25} className="animate-glow" />}
        </g>
      )}
      {stage === "adult" && (
        <>
          <circle cx={34} cy={74} r={6} fill={accent} className="animate-glow" />
          <circle cx={166} cy={74} r={6} fill={accent} className="animate-glow" />
        </>
      )}
      {/* 落ち込むと頭をかかえる */}
      {mood === "sad" && (
        <>
          {/* 肩 → ひじ（外側に張る）→ こめかみ に曲げた右腕 */}
          <path d="M127 145 L150 124 L139 100" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M127 145 L150 124 L139 100" fill="none" stroke={top} strokeWidth={8.5} strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx={137} cy={95} rx={8} ry={7} fill={SKIN} stroke={INK} strokeWidth={2.5} transform="rotate(-20 137 95)" />
        </>
      )}
    </>
  );
}

/* ================= みきひろ：黒髪ストレート × 緑パーカー ================= */

function Mikihiro({ stage, mood, accent }: P) {
  const hair = "#141418";
  const top = "#1f3b2d";
  return (
    <>
      {stage === "adult" && <Cape fill="#0f3d2a" edge={accent} />}
      <path d="M56 108 C52 64 74 46 100 46 C126 46 148 64 144 108 L136 104 L64 104 Z" fill={hair} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M78 132 Q100 146 122 132 L126 140 Q100 154 74 140 Z" fill={top} stroke={INK} strokeWidth={3} />
      <Body top={top} pants="#2a2a33" />
      {stage === "adult" ? (
        <>
          <path d="M72 140 Q100 132 128 140 L126 160 Q100 166 74 160 Z" fill="#8d99a6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M100 138 L100 162 M80 150 L120 150" stroke={accent} strokeWidth={2} />
          <Pair>
            <path d="M62 140 L80 134 L82 148 L60 152 Z" fill="#8d99a6" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          </Pair>
        </>
      ) : (
        <g stroke="#e8e8e8" strokeWidth={2} strokeLinecap="round">
          <line x1={94} y1={138} x2={92} y2={156} />
          <line x1={106} y1={138} x2={108} y2={156} />
        </g>
      )}
      <Head />
      <Eyes mood={mood} accent={accent} brow={hair} />
      <Mouth mood={mood} />
      {/* まっすぐな前髪 */}
      <path
        d="M58 98 C56 62 80 50 100 50 C120 50 144 62 142 98 L134 90 L126 96 L118 88 L108 96 L98 88 L88 96 L78 88 L68 96 Z"
        fill={hair}
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M80 60 C90 56 102 56 112 60" fill="none" stroke="#3a3a46" strokeWidth={2.5} strokeLinecap="round" />
      {/* 盾 */}
      {stage !== "baby" && (
        <g transform={stage === "adult" ? "translate(48 152) scale(1.25) translate(-48 -152)" : undefined}>
          <path d="M36 140 L58 134 L62 160 L50 172 L36 160 Z" fill="#33423b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M48 140 L50 166 M38 152 L60 147" stroke={accent} strokeWidth={2.5} />
        </g>
      )}
      {/* 剣 */}
      {stage === "adult" && (
        <g>
          <path d="M142 162 L142 106 L147 98 L152 106 L152 162 Z" fill="#dfe5ec" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <rect x={134} y={158} width={26} height={6} rx={2} fill={accent} stroke={INK} strokeWidth={2} />
          <rect x={144} y={164} width={6} height={10} fill="#3a2a1e" stroke={INK} strokeWidth={2} />
        </g>
      )}
    </>
  );
}

/* ================= たもん：重め前髪 × スタジャン ================= */

function Tamon({ stage, mood, accent }: P) {
  const hair = "#111115";
  const top = "#18181d";
  const stripe = "#e6dcc0";
  return (
    <>
      {stage === "adult" && (
        <>
          <Bolt x={24} y={60} s={1.6} fill={accent} />
          <Bolt x={150} y={40} s={1.3} fill={accent} />
          <circle cx={100} cy={110} r={74} fill={accent} fillOpacity={0.12} className="animate-glow" />
        </>
      )}
      <path d="M54 112 C46 64 72 42 100 42 C130 42 156 64 146 114 L140 126 L136 100 L64 100 L60 126 Z" fill={hair} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M78 132 Q100 148 122 132 L124 140 Q100 156 76 140 Z" fill="#0d0d10" stroke={INK} strokeWidth={3} />
      <Body top={top} pants="#2a2a33" />
      <path d="M80 138 Q100 148 120 138" fill="none" stroke={stripe} strokeWidth={3} />
      <path d="M82 143 Q100 152 118 143" fill="none" stroke={stripe} strokeWidth={1.5} />
      <Pair>
        <path d="M60 158 L68 163 M58 161 L66 166" stroke={stripe} strokeWidth={2} />
      </Pair>
      {stage !== "baby" && <Bolt x={100} y={142} s={0.75} fill={accent} />}
      <Head />
      <Eyes mood={mood} accent={accent} brow={hair} />
      <Mouth mood={mood} type="o" />
      {/* 目にかかる重めの前髪 */}
      <path
        d="M56 100 C54 60 80 46 100 46 C122 46 146 60 144 100 L136 92 L130 102 L122 92 L114 104 L106 92 L98 104 L90 92 L82 102 L74 92 L66 100 Z"
        fill={hair}
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <path d="M78 58 C90 52 108 52 120 58" fill="none" stroke="#34343e" strokeWidth={2.5} strokeLinecap="round" />
      {stage === "adult" && <path d="M120 52 L112 70 L120 68 L112 90" fill="none" stroke={accent} strokeWidth={3} strokeLinejoin="round" />}
      {stage === "kid" && <Bolt x={140} y={146} s={0.7} fill={accent} />}
    </>
  );
}

/* ================= ゆうが：くしゃっと茶髪 × 白T ================= */

function Yuga({ stage, mood, accent }: P) {
  const hair = "#a8723f";
  const top = "#eeeae2";
  const glove = stage === "baby" ? SKIN : accent;
  return (
    <>
      {stage === "adult" && (
        <path
          d="M40 180 C30 140 48 120 44 96 C58 110 60 90 70 76 C74 96 86 90 100 70 C114 90 126 96 130 76 C140 90 142 110 156 96 C152 120 170 140 160 180 Z"
          fill={accent}
          fillOpacity={0.3}
          className="animate-glow"
        />
      )}
      <path d="M56 104 C52 62 76 44 100 44 C126 44 150 62 144 104 L136 100 L64 100 Z" fill={hair} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <Body top={top} pants="#3b3f4a" hands={glove} />
      <path d="M88 137 Q100 145 112 137" fill="none" stroke="#b9b3a6" strokeWidth={2} />
      <rect x={108} y={146} width={11} height={11} fill="none" stroke="#b9b3a6" strokeWidth={1.8} />
      {stage === "adult" && (
        <Pair>
          <path d="M70 140 L66 166 L86 166 L90 137 Z" fill="#262a34" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M88 139 L85 166" stroke={accent} strokeWidth={2} />
        </Pair>
      )}
      {stage !== "baby" && (
        <Pair>
          <circle cx={60} cy={167} r={8} fill={accent} stroke={INK} strokeWidth={2.5} />
        </Pair>
      )}
      <Head />
      <Eyes mood={mood} accent={accent} brow="#6f4422" />
      <Mouth mood={mood} type="grin" />
      {/* くしゃっとした前髪 */}
      <path
        d="M56 98 C54 60 80 46 100 46 C122 46 146 58 144 98 L136 84 L130 96 L122 80 L114 94 L104 78 L96 94 L86 80 L80 94 L70 84 L64 96 Z"
        fill={hair}
        stroke={INK}
        strokeWidth={3.5}
        strokeLinejoin="round"
      />
      <g fill={hair} stroke={INK} strokeWidth={3} strokeLinejoin="round">
        <path d="M76 54 L68 36 L92 48 Z" />
        <path d="M98 48 L104 28 L114 48 Z" />
        <path d="M118 52 L134 40 L130 58 Z" />
      </g>
      <path d="M84 62 C92 56 104 56 112 60" fill="none" stroke="#d29a5e" strokeWidth={2.5} strokeLinecap="round" />
      {stage !== "baby" && (
        <>
          <path d="M58 84 Q100 72 142 84 L142 92 Q100 80 58 92 Z" fill={accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M58 86 L36 78 L40 92 Z" fill={accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
          {stage === "adult" && <path d="M56 88 L30 92 L38 100 Z" fill={accent} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />}
        </>
      )}
    </>
  );
}

/* ================= コア（たまご） ================= */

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

/* ================= 本体 ================= */

const RENDER: Record<SpeciesId, (p: P) => React.ReactElement> = {
  masato: Masato,
  kinkou: Kinkou,
  mikihiro: Mikihiro,
  tamon: Tamon,
  yuga: Yuga,
};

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
  const anim = !animate ? "" : mood === "sad" ? "animate-slump" : "animate-idle";
  const Render = RENDER[id];

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible" role="img" aria-label="育成キャラクター">
      <ellipse cx={100} cy={186} rx={52} ry={7} fill={accent} opacity={0.18} />
      <g
        className={`${anim} [transform-box:fill-box] [transform-origin:50%_100%]`}
        style={{ filter: `drop-shadow(0 0 ${mood === "happy" ? 6 : 4}px ${accent}${mood === "sad" ? "22" : "44"})` }}
      >
        {stage === "egg" ? (
          <Core accent={accent} level={level} />
        ) : (
          <g transform={`translate(100 176) scale(${SCALE[stage]}) translate(-100 -176)`}>
            <Render stage={stage} mood={mood} accent={accent} />
          </g>
        )}
      </g>
    </svg>
  );
}
