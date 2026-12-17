export function AreaChart({
  data,
  valueKey = "meals",
}: {
  data: { month: string; meals: number; donations: number }[];
  valueKey?: "meals" | "donations";
}) {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-line bg-paper/50 px-4 text-center text-sm text-ink-soft">
        No monthly donation activity recorded yet.
      </div>
    );
  }

  const values = data.map((d) => {
    const numeric = Number(d[valueKey]);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
  });
  const rawMax = Math.max(...values, 0);
  const max = rawMax > 0 ? rawMax : 1;
  const w = 560;
  const h = 220;
  const pad = 28;
  const step = data.length > 1 ? (w - pad * 2) / (data.length - 1) : 0;
  const points = values.map((v, i) => {
    const x = data.length === 1 ? w / 2 : pad + i * step;
    const y = h - pad - (v / max) * (h - pad * 2);
    return [x, y] as const;
  });
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
  const area = `${line} L${points[points.length - 1][0]},${h - pad} L${points[0][0]},${h - pad} Z`;
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-56 w-full">
        <path d={area} fill="#e7f0e4" />
        <path d={line} fill="none" stroke="#14382c" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={`${data[i].month}-${i}`}>
            <circle cx={p[0]} cy={p[1]} r="4" fill="#e25b32" />
            <text x={p[0]} y={h - 8} textAnchor="middle" fontSize="12" fill="#5e564e">
              {data[i].month}
            </text>
          </g>
        ))}
      </svg>
      {rawMax === 0 && (
        <p className="text-center text-xs text-ink-soft">
          No donation activity in this period.
        </p>
      )}
    </div>
  );
}

export function Bars({
  items,
}: {
  items: { label: string; value: number }[];
}) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span>{item.label}</span>
            <span className="text-ink-soft">{item.value}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-paper-deep">
            <div className="h-full rounded-full bg-pine" style={{ width: `${(item.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
