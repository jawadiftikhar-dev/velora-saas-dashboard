import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SectionHeader({
  index,
  title,
  description,
  action,
}: {
  index: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
      <div className="min-w-0">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-brand">
          {index} / {title}
        </p>
        <h2 className="mt-1 text-[17px] font-semibold tracking-tight text-fg">{title}</h2>
        {description && <p className="mt-0.5 max-w-2xl text-[11.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('overflow-hidden rounded-xl border border-line bg-surface shadow-card', className)}>{children}</div>;
}

export function PanelHeader({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
      <div className="flex min-w-0 items-start gap-2">
        {icon && <span className="mt-0.5 text-faint">{icon}</span>}
        <div className="min-w-0">
          <h3 className="text-[12px] font-semibold tracking-tight text-fg">{title}</h3>
          {description && <p className="mt-0.5 text-[10.5px] text-muted">{description}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function LedgerRow({
  title,
  description,
  children,
  className,
  last,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  last?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6',
        !last && 'border-b border-line/70',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-[12px] font-medium text-fg">{title}</p>
        {description && <p className="mt-0.5 max-w-lg text-[10.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
