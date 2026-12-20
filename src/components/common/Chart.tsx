import { useState } from 'react';

export interface ChartSeriesPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export function TrendLineChart({
  title,
  subtitle,
  data,
  primaryLabel = 'Primary',
  secondaryLabel,
  valuePrefix = '',
  valueSuffix = '',
}: {
  title: string;
  subtitle?: string;
  data: ChartSeriesPoint[];
  primaryLabel?: string;
  secondaryLabel?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 560;
  const height = 210;
  const padX = 36;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const allVals = data.flatMap((d) =>
    d.secondaryValue !== undefined ? [d.value, d.secondaryValue] : [d.value]
  );
  const maxVal = Math.max(...allVals, 1) * 1.12;
  const minVal = Math.min(...allVals, 0) * 0.85;
  const span = Math.max(maxVal - minVal, 1);

  const toX = (i: number) =>
    data.length <= 1 ? padX + innerW / 2 : padX + (i / (data.length - 1)) * innerW;
  const toY = (v: number) => padY + innerH - ((v - minVal) / span) * innerH;

  const primaryPoints = data.map((d, i) => `${toX(i)},${toY(d.value)}`).join(' ');
  const areaPoints = `${toX(0)},${padY + innerH} ${primaryPoints} ${toX(data.length - 1)},${padY + innerH}`;
  const secondaryPoints =
    secondaryLabel && data.every((d) => d.secondaryValue !== undefined)
      ? data.map((d, i) => `${toX(i)},${toY(d.secondaryValue!)}`).join(' ')
      : null;

  return (
    <div
      className="rounded-xl border p-5 theme-transition"
      style={{
        backgroundColor: 'var(--theme-card)',
        borderColor: 'var(--theme-border)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          {subtitle && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--theme-text-muted)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--theme-chart-1)' }} />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--theme-chart-2)' }} />
              {secondaryLabel}
            </span>
          )}
        </div>
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible" role="img" aria-label={title}>
          {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
            const y = padY + innerH * frac;
            return (
              <line
                key={frac}
                x1={padX}
                x2={width - padX}
                y1={y}
                y2={y}
                stroke="var(--theme-border)"
                strokeDasharray="3 3"
              />
            );
          })}

          <polygon points={areaPoints} fill="var(--theme-chart-1)" opacity="0.12" />
          <polyline
            fill="none"
            stroke="var(--theme-chart-1)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={primaryPoints}
          />
          {secondaryPoints && (
            <polyline
              fill="none"
              stroke="var(--theme-chart-2)"
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={secondaryPoints}
            />
          )}

          {data.map((d, i) => {
            const cx = toX(i);
            const cy = toY(d.value);
            const isHovered = hoveredIdx === i;
            return (
              <g key={d.label}>
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : 3.5}
                  fill="var(--theme-card)"
                  stroke="var(--theme-chart-1)"
                  strokeWidth="2.2"
                />
                {d.secondaryValue !== undefined && (
                  <circle
                    cx={cx}
                    cy={toY(d.secondaryValue)}
                    r={isHovered ? 4.5 : 3}
                    fill="var(--theme-card)"
                    stroke="var(--theme-chart-2)"
                    strokeWidth="2"
                  />
                )}
                <text
                  x={cx}
                  y={height - 4}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--theme-text-muted)"
                >
                  {d.label}
                </text>
                <rect
                  x={cx - 22}
                  y={padY}
                  width={44}
                  height={innerH}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute top-2 right-2 px-3 py-2 rounded-lg border shadow-md text-xs pointer-events-none"
            style={{
              backgroundColor: 'var(--theme-card)',
              borderColor: 'var(--theme-border)',
              color: 'var(--theme-text)',
            }}
          >
            <div className="font-semibold mb-0.5">{data[hoveredIdx].label}</div>
            <div className="font-mono-num">
              {primaryLabel}: {valuePrefix}
              {data[hoveredIdx].value.toLocaleString()}
              {valueSuffix}
            </div>
            {data[hoveredIdx].secondaryValue !== undefined && secondaryLabel && (
              <div className="font-mono-num" style={{ color: 'var(--theme-text-muted)' }}>
                {secondaryLabel}: {valuePrefix}
                {data[hoveredIdx].secondaryValue?.toLocaleString()}
                {valueSuffix}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function BarComparisonChart({
  title,
  subtitle,
  data,
  unit = '',
}: {
  title: string;
  subtitle?: string;
  data: { label: string; value: number; accent?: boolean }[];
  unit?: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div
      className="rounded-xl border p-5 theme-transition"
      style={{
        backgroundColor: 'var(--theme-card)',
        borderColor: 'var(--theme-border)',
      }}
    >
      <div className="mb-4">
        <h3 className="text-sm font-bold">{title}</h3>
        {subtitle && (
          <p className="text-xs mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {data.map((item, idx) => {
          const pct = Math.max(4, Math.round((item.value / max) * 100));
          const isHovered = hoveredIdx === idx;
          return (
            <div
              key={item.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium">{item.label}</span>
                <span className="font-mono-num font-semibold">
                  {item.value.toLocaleString()}
                  {unit}
                </span>
              </div>
              <div
                className="h-2.5 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--theme-surface)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: item.accent
                      ? 'var(--theme-chart-2)'
                      : 'var(--theme-chart-1)',
                    opacity: hoveredIdx !== null && !isHovered ? 0.65 : 1,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
