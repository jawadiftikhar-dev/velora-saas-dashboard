import {
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { ChevronDown, Loader2, Search } from 'lucide-react';
import { cn, initials } from '@/lib/utils';

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger' | 'subtle';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon' | 'icon-sm';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.08)] hover:opacity-90 active:opacity-95',
  secondary: 'border border-line bg-surface text-fg shadow-sm hover:border-fg/20 hover:bg-fg/[0.03] active:bg-fg/[0.05]',
  ghost: 'text-muted hover:bg-fg/[0.05] hover:text-fg',
  outline: 'border border-line bg-transparent text-fg hover:bg-fg/[0.04]',
  danger: 'bg-negative text-white shadow-sm hover:opacity-90',
  subtle: 'bg-brand/10 text-brand hover:bg-brand/15',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 rounded-lg px-3 text-xs',
  md: 'h-9 rounded-lg px-3.5 text-[13px]',
  lg: 'h-11 rounded-xl px-5 text-sm',
  icon: 'h-9 w-9 rounded-lg',
  'icon-sm': 'h-8 w-8 rounded-lg',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'secondary', size = 'md', loading, leftIcon, rightIcon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50',
        buttonVariants[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : leftIcon}
      {children}
      {rightIcon}
    </button>
  );
});

/* ---------------------------------- Badge ---------------------------------- */

type BadgeVariant = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info' | 'outline';

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: 'bg-fg/[0.06] text-muted',
  brand: 'bg-brand/10 text-brand',
  success: 'bg-positive/10 text-positive',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-negative/10 text-negative',
  info: 'bg-sky-500/10 text-sky-700 dark:text-sky-400',
  outline: 'border border-line text-muted',
};

export function Badge({
  children,
  variant = 'neutral',
  dot,
  className,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium leading-5',
        badgeVariants[variant],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const statusMap: Record<string, { label: string; variant: BadgeVariant }> = {
  active: { label: 'Active', variant: 'success' },
  trialing: { label: 'Trialing', variant: 'brand' },
  past_due: { label: 'Past due', variant: 'warning' },
  churned: { label: 'Churned', variant: 'danger' },
  paid: { label: 'Paid', variant: 'success' },
  open: { label: 'Open', variant: 'brand' },
  overdue: { label: 'Overdue', variant: 'danger' },
  draft: { label: 'Draft', variant: 'neutral' },
  completed: { label: 'Completed', variant: 'success' },
  'on-hold': { label: 'On hold', variant: 'warning' },
  archived: { label: 'Archived', variant: 'neutral' },
  backlog: { label: 'Backlog', variant: 'neutral' },
  todo: { label: 'To do', variant: 'info' },
  'in-progress': { label: 'In progress', variant: 'brand' },
  review: { label: 'In review', variant: 'warning' },
  done: { label: 'Done', variant: 'success' },
  invited: { label: 'Invited', variant: 'warning' },
  suspended: { label: 'Suspended', variant: 'danger' },
  ready: { label: 'Ready', variant: 'success' },
  running: { label: 'Running', variant: 'brand' },
  failed: { label: 'Failed', variant: 'danger' },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const entry = statusMap[status] ?? { label: status.replace(/[-_]/g, ' '), variant: 'neutral' as BadgeVariant };
  return (
    <Badge variant={entry.variant} dot className={cn('capitalize', className)}>
      {entry.label}
    </Badge>
  );
}

const priorityMap: Record<string, { label: string; className: string }> = {
  low: { label: 'Low', className: 'text-muted bg-fg/[0.06]' },
  medium: { label: 'Medium', className: 'text-sky-700 dark:text-sky-400 bg-sky-500/10' },
  high: { label: 'High', className: 'text-warning bg-warning/10' },
  urgent: { label: 'Urgent', className: 'text-negative bg-negative/10' },
};

export function PriorityBadge({ priority }: { priority: string }) {
  const entry = priorityMap[priority] ?? priorityMap.low;
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium', entry.className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {entry.label}
    </span>
  );
}

/* ---------------------------------- Inputs --------------------------------- */

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'h-9 w-full rounded-lg border border-line bg-surface px-3 text-[13px] text-fg shadow-sm outline-none transition placeholder:text-faint hover:border-fg/20 focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50',
        invalid && 'border-negative focus:border-negative focus:ring-negative/20',
        className,
      )}
      {...props}
    />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(
          'w-full rounded-lg border border-line bg-surface px-3 py-2 text-[13px] leading-relaxed text-fg shadow-sm outline-none transition placeholder:text-faint hover:border-fg/20 focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      />
    );
  },
);

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, wrapperClassName, children, ...props },
  ref,
) {
  return (
    <div className={cn('relative', wrapperClassName)}>
      <select
        ref={ref}
        className={cn(
          'h-9 w-full appearance-none rounded-lg border border-line bg-surface pl-3 pr-8 text-[13px] text-fg shadow-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
    </div>
  );
});

export function Label({ children, htmlFor, className }: { children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn('text-xs font-medium text-fg', className)}>
      {children}
    </label>
  );
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  const generatedId = useId();
  const id = htmlFor ?? `field-${generatedId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const helpId = `${id}-help`;
  let content = children;

  if (label && isValidElement(children)) {
    const element = children as ReactElement<Record<string, unknown>>;
    const props = element.props as Record<string, unknown>;
    content = cloneElement(element, {
      id: props.id ?? id,
      'aria-label': props['aria-label'] ?? label,
      ...(error ? { 'aria-invalid': true } : {}),
      ...(hint || error ? { 'aria-describedby': props['aria-describedby'] ?? helpId } : {}),
    });
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && <Label htmlFor={id}>{label}</Label>}
      {content}
      {error ? (
        <p id={helpId} className="text-[11px] font-medium text-negative">{error}</p>
      ) : hint ? (
        <p id={helpId} className="text-[11px] text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  className,
  inputClassName,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn('pl-8', inputClassName)}
        aria-label={placeholder}
      />
    </div>
  );
}

/* ---------------------------------- Layout --------------------------------- */

export function Card({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-xl border border-line bg-surface shadow-card', className)} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-start justify-between gap-3 border-b border-line px-4 py-3.5', className)}>
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold tracking-tight text-fg">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/* ---------------------------------- Avatar --------------------------------- */

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const avatarSizes: Record<AvatarSize, string> = {
  xs: 'h-5 w-5 text-[8px]',
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-8 w-8 text-[11px]',
  lg: 'h-10 w-10 text-xs',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({
  name,
  color = '#6d5ef2',
  size = 'md',
  className,
}: {
  name: string;
  color?: string;
  size?: AvatarSize;
  className?: string;
}) {
  return (
    <span
      title={name}
      style={{ backgroundColor: `${color}22` }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-fg ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]',
        avatarSizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarGroup({
  people,
  max = 4,
  size = 'sm',
}: {
  people: Array<{ name: string; avatarColor: string }>;
  max?: number;
  size?: AvatarSize;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((person) => (
        <Avatar key={person.name} name={person.name} color={person.avatarColor} size={size} className="ring-2 ring-surface" />
      ))}
      {rest > 0 && (
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-fg/[0.06] text-[10px] font-semibold text-muted ring-2 ring-surface">
          +{rest}
        </span>
      )}
    </div>
  );
}

/* --------------------------------- Progress -------------------------------- */

export function Progress({
  value,
  color,
  className,
  size = 'md',
  label = 'Progress',
}: {
  value: number;
  color?: string;
  className?: string;
  size?: 'sm' | 'md';
  label?: string;
}) {
  const safe = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('w-full overflow-hidden rounded-full bg-fg/[0.08]', size === 'sm' ? 'h-1' : 'h-1.5', className)}
    >
      <div
        className="h-full rounded-full bg-brand transition-[width] duration-500"
        style={{ width: `${safe}%`, ...(color ? { backgroundColor: color } : {}) }}
      />
    </div>
  );
}

/* ---------------------------------- Switch --------------------------------- */

export function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-brand' : 'bg-fg/15',
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[18px]' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}

/* ----------------------------------- Tabs ---------------------------------- */

export interface TabItem {
  value: string;
  label: string;
  icon?: ReactNode;
  count?: number;
}

export function Tabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: TabItem[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center gap-1 overflow-x-auto border-b border-line no-scrollbar', className)} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            'relative flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium transition-colors',
            value === tab.value ? 'text-fg' : 'text-muted hover:text-fg',
          )}
        >
          {tab.icon}
          {tab.label}
          {typeof tab.count === 'number' && (
            <span className="rounded bg-fg/[0.06] px-1.5 py-0.5 text-[10px] font-semibold text-muted">{tab.count}</span>
          )}
          {value === tab.value && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
        </button>
      ))}
    </div>
  );
}

export function Segmented({
  options,
  value,
  onChange,
  className,
  ariaLabel,
}: {
  options: Array<{ value: string; label: ReactNode; ariaLabel?: string }>;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div className={cn('inline-flex items-center gap-0.5 rounded-lg border border-line bg-bg p-0.5', className)} role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          aria-label={option.ariaLabel ?? (typeof option.label === 'string' ? option.label : option.value)}
          className={cn(
            'inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-all',
            value === option.value ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Tooltip -------------------------------- */

export function Tooltip({
  label,
  children,
  side = 'top',
  className,
}: {
  label: string;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'right';
  className?: string;
}) {
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-line bg-elevated px-2 py-1 text-[10px] font-medium text-fg opacity-0 shadow-pop transition-opacity group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100',
          side === 'top' && 'bottom-full left-1/2 mb-1.5 -translate-x-1/2',
          side === 'bottom' && 'left-1/2 top-full mt-1.5 -translate-x-1/2',
          side === 'right' && 'left-full top-1/2 ml-2 -translate-y-1/2',
        )}
      >
        {label}
      </span>
    </span>
  );
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded border border-line bg-surface px-1 font-sans text-[10px] font-medium text-muted shadow-[0_1px_0_rgb(var(--line))]',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
