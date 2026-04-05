type MiniChartProps = {
  values: number[];
};

export function MiniChart({ values }: MiniChartProps) {
  if (!values.length) {
    return null;
  }

  const width = 220;
  const height = 72;
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const range = Math.max(maxValue - minValue, 1);

  const points = values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * width;
      const y = height - ((value - minValue) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-[72px] w-full rounded-2xl border border-white/8 bg-white/[0.03] p-2"
    >
      <defs>
        <linearGradient id="citylab-chart" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#76d6ff" />
          <stop offset="100%" stopColor="#eef6ff" />
        </linearGradient>
      </defs>
      <polyline
        fill="none"
        stroke="url(#citylab-chart)"
        strokeWidth="3"
        points={points}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
