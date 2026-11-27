const R = 78;
const C = 2 * Math.PI * R;

export default function RateGauge({ rate, required }: { rate: number | null; required: number }) {
  const value = rate ?? 0;
  const color = rate === null ? "#c7c2d6" : value >= required + 5 ? "#2fb36d" : value >= required ? "#f2a516" : "#ef4f5f";
  const angle = (required / 100) * 2 * Math.PI - Math.PI / 2;
  const mx1 = 100 + (R - 16) * Math.cos(angle);
  const my1 = 100 + (R - 16) * Math.sin(angle);
  const mx2 = 100 + (R + 16) * Math.cos(angle);
  const my2 = 100 + (R + 16) * Math.sin(angle);

  return (
    <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={`出席率 ${rate === null ? "記録なし" : value.toFixed(1) + "%"}`}>
      <circle cx={100} cy={100} r={R} fill="none" stroke="#ece8f4" strokeWidth={18} />
      <circle
        cx={100}
        cy={100}
        r={R}
        fill="none"
        stroke={color}
        strokeWidth={18}
        strokeLinecap="round"
        strokeDasharray={`${(C * value) / 100} ${C}`}
        transform="rotate(-90 100 100)"
        className="transition-[stroke-dasharray] duration-700"
      />
      <line x1={mx1} y1={my1} x2={mx2} y2={my2} stroke="#3b2f4a" strokeWidth={4} strokeLinecap="round" />
      <text x={100} y={96} textAnchor="middle" fontSize={34} fontWeight={800} fill="#3b2f4a">
        {rate === null ? "--" : value.toFixed(1)}
        <tspan fontSize={16}>%</tspan>
      </text>
      <text x={100} y={122} textAnchor="middle" fontSize={12} fill="#7a7090">
        基準 {required}%
      </text>
    </svg>
  );
}
