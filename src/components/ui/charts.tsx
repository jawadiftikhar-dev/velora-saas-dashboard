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
  labelFormatter,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  valueFormatter?: (value: number, name: string) => string;
  labelFormatter?: (label: string | number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[150px] rounded-xl border border-line/80 bg-elevated/90 px-3.5 py-2.5 shadow-pop backdrop-blur-md">
      {label !== undefined && (
        <p className="mb-2 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-faint">
          {labelFormatter ? labelFormatter(label) : label}
        </p>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, index) => {
          const value = typeof entry.value === 'number' ? entry.value : Number(entry.value ?? 0);
          const name = String(entry.name ?? entry.dataKey ?? '');
          const color = entry.color ?? chartColors.brand;
          return (
            <div key={`${name}-${index}`} className="flex items-center justify-between gap-5 text-[11px]">
              <span className="flex items-center gap-1.5 text-muted">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: color, boxShadow: `0 0 0 3px ${color}1f` }}
                />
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
              <stop offset="0%" stopColor={color} stopOpacity={0.32} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.75}
            strokeLinecap="round"
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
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
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: item.color, boxShadow: `0 0 0 3px ${item.color}1f` }}
          />
          {item.label}
          {item.value && <span className="font-semibold tabular-nums text-fg">{item.value}</span>}
        </div>
      ))}
    </div>
  );
}

export function ChartStatStrip({
  items,
  className,
}: {
  items: Array<{ label: string; value: string; hint?: string; tone?: 'positive' | 'negative' | 'neutral' }>;
  className?: string;
}) {
  return (
    <div
      className={cn('grid overflow-hidden rounded-xl border border-line bg-bg/40', className)}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <div key={item.label} className="border-l border-line px-3 py-2.5 first:border-l-0">
          <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-faint">{item.label}</p>
          <p className="mt-0.5 flex items-baseline gap-1 text-[13px] font-semibold tabular-nums text-fg">
            <span
              className={cn(
                item.tone === 'positive' && 'text-positive',
                item.tone === 'negative' && 'text-negative',
              )}
            >
              {item.value}
            </span>
            {item.hint && <span className="text-[9px] font-normal text-faint">{item.hint}</span>}
          </p>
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
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - thickness / 2 - 6}
          fill="none"
          stroke="rgb(var(--brand) / 0.16)"
          strokeWidth={1}
          strokeDasharray="1 5"
        />
        {data.map((entry) => {
          const segment = (entry.value / total) * circumference;
          const dash = Math.max(segment - 5, 0.5);
          const circle = (
            <circle
              key={entry.name}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={entry.color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
              className="transition-opacity duration-200 hover:opacity-75"
            >
              <title>{`${entry.name}: ${entry.value}%`}</title>
            </circle>
          );
          offset += segment;
          return circle;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-[17px] font-semibold tracking-tight text-fg">{centerValue}</p>
        <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-faint">{centerLabel}</p>
      </div>
    </div>
  );
}
