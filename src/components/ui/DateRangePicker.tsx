import { useState } from 'react';
import { CalendarDays, Check, ChevronDown } from 'lucide-react';
import { Button, Input } from './primitives';
import { Dropdown } from './overlays';
import { cn, formatDate } from '@/lib/utils';

export interface DateRange {
  label: string;
  days: number | null;
  from?: string;
  to?: string;
}

export const defaultDateRange: DateRange = { label: 'Last 30 days', days: 30 };

const presets: DateRange[] = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'This month', days: new Date().getDate() },
  { label: 'Year to date', days: Math.ceil((Date.now() - new Date(new Date().getFullYear(), 0, 1).getTime()) / 86_400_000) },
  { label: 'All time', days: null },
];

export function DateRangePicker({
  value,
  onChange,
  className,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}) {
  const [from, setFrom] = useState(value.from ?? '');
  const [to, setTo] = useState(value.to ?? '');

  const applyCustom = (close: () => void) => {
    if (!from || !to) return;
    const days = Math.max(1, Math.ceil((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000) + 1);
    onChange({ label: `${formatDate(from, { month: 'short', day: 'numeric' })} – ${formatDate(to, { month: 'short', day: 'numeric' })}`, days, from, to });
    close();
  };

  return (
    <Dropdown
      className={className}
      width="w-64"
      closeOnContentClick={false}
      trigger={
        <Button variant="secondary" size="md" leftIcon={<CalendarDays className="h-3.5 w-3.5" />} rightIcon={<ChevronDown className="h-3 w-3 opacity-60" />}>
          {value.label}
        </Button>
      }
    >
      {(close) => (
        <div className="p-1">
          {presets.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                onChange(preset);
                close();
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium transition-colors hover:bg-fg/[0.05]',
                value.label === preset.label ? 'text-brand' : 'text-fg',
              )}
            >
              {preset.label}
              {value.label === preset.label && <Check className="h-3.5 w-3.5" />}
            </button>
          ))}
          <div className="my-1 h-px bg-line" />
          <div className="space-y-2 px-2 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-faint">Custom range</p>
            <div className="grid grid-cols-2 gap-1.5">
              <Input aria-label="Start date" type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="h-8 px-2 text-[11px]" />
              <Input aria-label="End date" type="date" value={to} onChange={(event) => setTo(event.target.value)} className="h-8 px-2 text-[11px]" />
            </div>
            <Button size="sm" variant="primary" className="w-full" disabled={!from || !to} onClick={() => applyCustom(close)}>
              Apply range
            </Button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}
