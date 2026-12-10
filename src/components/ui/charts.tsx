import { useId } from 'react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { cn } from '@/lib/utils';

export const chartColors = {
  brand: 'rgb(var(--brand))',
  positive: 'rgb(var(--positive))',
  warning: 'rgb(var(--warning))',
  negative: 'rgb(var(--negative))',
  sky: '#0ea5e9',
  pink: '#ec4899',
  emerald: '#10b981',
  amber: '#f59e0b',
  violet: '#8b5cf6',
  slate: '#64748b',
};

interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  valueFormatter?: (value: number, name: string) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[140px] rounded-lg border border-line bg-elevated/95 px-3 py-2 shadow-pop backdrop-blur">
      {label !== undefined && <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-faint">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry, index) => {
          const value = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? '');
          return (
            <div key={`${name}-${index}`} className="flex items-center justify-between gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.color ?? chartColors.brand }} />
                {name}
              </span>
              <span className="font-semibold tabular-nums text-fg">
                {valueFormatter ? valueFormatter(value, name) : value.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Sparkline({
  data,
  color = chartColors.brand,
  className,
}: {
  data: number[];
  color?: string;
  className?: string;
}) {
  const rawId = useId();
  const gradientId = `spark-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const chartData = data.map((value, index) => ({ index, value }));
  return (
    <div className={cn('h-10 w-full', className)} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} fill={`url(#${gradientId})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartLegend({ items }: { items: Array<{ label: string; color: string; value?: string }> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-[11px] text-muted">
          <span className="h-2 w-2 rounded-[3px]" style={{ backgroundColor: item.color }} />
          {item.label}
          {item.value && <span className="font-semibold text-fg">{item.value}</span>}
        </div>
      ))}
    </div>
  );
}

export function Donut({
  data,
  centerValue,
  centerLabel,
  size = 176,
  thickness = 20,
  className,
}: {
  data: Array<{ name: string; value: number; color: string }>;
  centerValue: string;
  centerLabel: string;
  size?: number;
  thickness?: number;
  className?: string;
}) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0) || 1;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const summary = data.map((entry) => `${entry.name} ${entry.value}%`).join(', ');
  let offset = 0;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${centerLabel}: ${summary}`}
        className="shrink-0"
      >
        <title>{`${centerLabel}: ${summary}`}</title>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgb(var(--line) / 0.4)" strokeWidth={thickness} />
        {data.map((entry) => {
          const segment = (entry.value / total) * circumference;
          const dash = Math.max(segment - 4, 0.5);
          const circle = (
            <circle
              key={entry.name}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={entry.color}
              strokeWidth={thickness}
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          );
          offset += segment;
          return circle;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-lg font-semibold tracking-tight text-fg">{centerValue}</p>
        <p className="text-[10px] text-faint">{centerLabel}</p>
      </div>
    </div>
  );
}
