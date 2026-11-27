import { glowOf, rateColor } from "./parts";

const R = 78;
const C = 2 * Math.PI * R;

export default function RateGauge({ rate, required }: { rate: number | null; required: number }) {
  const value = rate ?? 0;
  const color = rateColor(rate, required);
  const angle = (required / 100) * 2 * Math.PI - Math.PI / 2;
  const at = (r: number) => [100 + r * Math.cos(angle), 100 + r * Math.sin(angle)];
  const [mx1, my1] = at(R - 14);
  const [mx2, my2] = at(R + 14);

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={`出席率 ${rate === null ? "記録なし" : value.toFixed(1) + "%"}`}>
      {/* 目盛り */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * 2 * Math.PI;
        return (
          <line
            key={i}
            x1={100 + 94 * Math.cos(a)}
            y1={100 + 94 * Math.sin(a)}
            x2={100 + (i % 5 ? 90 : 87) * Math.cos(a)}
            y2={100 + (i % 5 ? 90 : 87) * Math.sin(a)}
            style={{ stroke: "var(--line)" }}
            strokeWidth={1.5}
          />
        );
      })}
      <circle cx={100} cy={100} r={R} fill="none" style={{ stroke: "var(--panel2)" }} strokeWidth={14} />
      <circle
        cx={100}
        cy={100}
        r={R}
        fill="none"
        style={{ stroke: color, filter: `drop-shadow(0 0 6px ${glowOf(color, 100)})` }}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={`${(C * value) / 100} ${C}`}
        transform="rotate(-90 100 100)"
        className="transition-[stroke-dasharray] duration-700"
      />
      <line x1={mx1} y1={my1} x2={mx2} y2={my2} style={{ stroke: "var(--fg)" }} strokeWidth={3} strokeLinecap="round" />
      <text x={100} y={102} textAnchor="middle" fontSize={34} fontWeight={900} style={{ fill: "var(--fg)" }} className="font-tech">
        {rate === null ? "--" : value.toFixed(1)}
        <tspan fontSize={14} style={{ fill: "var(--mute)" }}>
          %
        </tspan>
      </text>
      <text x={100} y={126} textAnchor="middle" fontSize={10} letterSpacing={2} style={{ fill: "var(--mute)" }} className="font-tech">
        BORDER {required}%
      </text>
    </svg>
  );
}
