import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  DollarSign,
  Moon,
  Percent,
  Plus,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
  UserMinus,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, formatDate, number, percent, timeAgo } from '@/lib/utils';
import { AvatarGroup, Badge, Button, Card, CardHeader, Progress, StatusBadge } from '@/components/ui/primitives';
import { Dropdown } from '@/components/ui/overlays';
import { PageHeader } from '@/components/ui/PageHeader';
import { DateRangePicker, defaultDateRange, type DateRange } from '@/components/ui/DateRangePicker';
import { ChartLegend, ChartStatStrip, ChartTooltip, Donut, Sparkline, chartColors } from '@/components/ui/charts';

const trafficSources = [
  { name: 'Direct', value: 38, color: chartColors.brand },
  { name: 'Organic search', value: 27, color: chartColors.sky },
  { name: 'Referrals', value: 18, color: chartColors.emerald },
  { name: 'Social', value: 11, color: chartColors.amber },
  { name: 'Email', value: 6, color: chartColors.pink },
];

const widgetLabels: Record<string, string> = {
  kpis: 'Key metrics',
  revenue: 'Revenue overview',
  traffic: 'Traffic sources',
  activity: 'Activity feed',
  projects: 'Top projects',
  tasks: 'Tasks due soon',
  performance: 'Performance metrics',
};

function buildDaily() {
  const today = new Date();
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (364 - index));
    const wave = Math.sin(index / 5) * 160 + Math.cos(index / 9) * 90;
    return {
      date: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: Math.round(1250 + index * 9.4 + wave),
      expenses: Math.round(720 + index * 3.8 + Math.sin(index / 6) * 55),
      users: Math.round(1180 + index * 4.2 + Math.sin(index / 7) * 85),
      conversion: Number((4.2 + Math.sin(index / 10) * 0.45 + index * 0.002).toFixed(2)),
      churn: Number((1.45 - index * 0.0008 + Math.cos(index / 8) * 0.12).toFixed(2)),
    };
  });
}

function delta(values: number[]): number {
  if (values.length < 2 || !values[0]) return 0;
  return ((values[values.length - 1] - values[0]) / values[0]) * 100;
}

function KpiCard({
  label,
  value,
  change,
  icon,
  data,
  color,
  invert,
}: {
  label: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  data: number[];
  color: string;
  invert?: boolean;
}) {
  const good = invert ? change <= 0 : change >= 0;
  return (
    <Card className="group p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-pop">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fg/[0.04]" style={{ color }}>{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-fg tabular-nums">{value}</p>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className={cn('inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold', good ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative')}>
            {change >= 0 ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
            {percent(change)}
          </span>
          <span className="text-[9.5px] text-faint">vs start</span>
        </div>
        <Sparkline data={data} color={color} className="h-9 w-24" />
      </div>
    </Card>
  );
}

function ActivityIcon({ type }: { type: string }) {
  const map: Record<string, React.ReactNode> = {
    mention: <span className="text-brand">@</span>,
    billing: <DollarSign className="h-3.5 w-3.5 text-positive" />,
    project: <CheckCircle2 className="h-3.5 w-3.5 text-sky-500" />,
    security: <Moon className="h-3.5 w-3.5 text-warning" />,
    system: <Users className="h-3.5 w-3.5 text-muted" />,
  };
  return <>{map[type] ?? map.system}</>;
}

export default function Overview() {
  const { state, updateItem, update } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [range, setRange] = useState<DateRange>(defaultDateRange);
  const [revenueView, setRevenueView] = useState<'revenue' | 'expenses' | 'net'>('revenue');

  const widgets = state.preferences.dashboardWidgets;

  const daily = useMemo(() => buildDaily(), []);
  const filtered = useMemo(() => daily.slice(-Math.min(range.days ?? 365, 365)), [daily, range.days]);

  const points = useMemo(() => {
    const chunkSize = Math.max(1, Math.ceil(filtered.length / 30));
    const result = [];
    for (let index = 0; index < filtered.length; index += chunkSize) {
      const slice = filtered.slice(index, index + chunkSize);
      result.push({
        label: slice[0].label,
        revenue: slice.reduce((sum, entry) => sum + entry.revenue, 0),
        expenses: slice.reduce((sum, entry) => sum + entry.expenses, 0),
        net: slice.reduce((sum, entry) => sum + entry.revenue - entry.expenses, 0),
        users: Math.round(slice.reduce((sum, entry) => sum + entry.users, 0) / slice.length),
        conversion: slice[slice.length - 1].conversion,
        churn: slice[slice.length - 1].churn,
      });
    }
    return result;
  }, [filtered]);

  const totals = useMemo(
    () => ({
      revenue: filtered.reduce((sum, entry) => sum + entry.revenue, 0),
      expenses: filtered.reduce((sum, entry) => sum + entry.expenses, 0),
      users: filtered[filtered.length - 1]?.users ?? 0,
      conversion: filtered[filtered.length - 1]?.conversion ?? 0,
      churn: filtered[filtered.length - 1]?.churn ?? 0,
    }),
    [filtered],
  );

  const revenueTarget = useMemo(() => {
    const average = points.reduce((sum, point) => sum + point.revenue, 0) / Math.max(points.length, 1);
    return Math.round((average * 1.15) / 100) * 100;
  }, [points]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const firstName = state.profile.name.split(' ')[0];

  const dueTasks = [...state.tasks]
    .filter((task) => task.status !== 'done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  const activeProjects = [...state.projects]
    .filter((project) => project.status === 'active')
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 4);

  const performance = [
    { label: 'Activation rate', value: 68, target: 'Target 70%', delta: '+4.2%' },
    { label: 'Trial → paid', value: 42, target: 'Target 40%', delta: '+1.8%' },
    { label: 'Net retention', value: 91, target: 'Target 95%', delta: '-0.6%' },
    { label: 'NPS score', value: 78, target: 'Target 75', delta: '+6 pts' },
  ];

  const toggleWidget = (key: string) => {
    update('preferences', {
      ...state.preferences,
      dashboardWidgets: { ...widgets, [key]: !widgets[key] },
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={`${greeting}, ${firstName}`}
        description="Here’s what’s happening across your workspace today."
        actions={
          <>
            <DateRangePicker value={range} onChange={setRange} />
            <Dropdown
              width="w-56"
              closeOnContentClick={false}
              trigger={
                <Button variant="secondary" leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}>
                  Customize
                </Button>
              }
            >
              <div className="flex items-center justify-between px-2 py-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-faint">Dashboard widgets</p>
                <button
                  className="text-[10px] font-medium text-brand hover:underline"
                  onClick={() =>
                    update('preferences', {
                      ...state.preferences,
                      dashboardWidgets: Object.fromEntries(Object.keys(widgetLabels).map((key) => [key, true])),
                    })
                  }
                >
                  Show all
                </button>
              </div>
              {Object.entries(widgetLabels).map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[12px] text-fg hover:bg-fg/[0.05]">
                  <input type="checkbox" className="h-3.5 w-3.5 accent-brand" checked={!!widgets[key]} onChange={() => toggleWidget(key)} />
                  {label}
                </label>
              ))}
            </Dropdown>
            <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/projects?new=1')}>
              New project
            </Button>
          </>
        }
      />

      {widgets.kpis && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Revenue"
            value={currency(totals.revenue, true)}
            change={delta(points.map((point) => point.revenue))}
            icon={<Wallet className="h-3.5 w-3.5" />}
            data={points.map((point) => point.revenue)}
            color={chartColors.brand}
          />
          <KpiCard
            label="Active users"
            value={number(totals.users, true)}
            change={delta(points.map((point) => point.users))}
            icon={<Users className="h-3.5 w-3.5" />}
            data={points.map((point) => point.users)}
            color={chartColors.sky}
          />
          <KpiCard
            label="Conversion"
            value={`${totals.conversion.toFixed(1)}%`}
            change={delta(points.map((point) => point.conversion))}
            icon={<Percent className="h-3.5 w-3.5" />}
            data={points.map((point) => point.conversion)}
            color={chartColors.emerald}
          />
          <KpiCard
            label="Churn rate"
            value={`${totals.churn.toFixed(1)}%`}
            change={delta(points.map((point) => point.churn))}
            icon={<UserMinus className="h-3.5 w-3.5" />}
            data={points.map((point) => point.churn)}
            color={chartColors.amber}
            invert
          />
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        {widgets.revenue && (
          <Card className="lg:col-span-2">
            <CardHeader
              title="Revenue overview"
              description={`Revenue and spend · ${range.label.toLowerCase()}`}
              action={
                <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
                  {(['revenue', 'expenses', 'net'] as const).map((view) => (
                    <button
                      key={view}
                      onClick={() => setRevenueView(view)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-all',
                        revenueView === view ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
                      )}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              }
            />
            <div className="p-4">
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-faint">
                    {revenueView === 'revenue' ? 'Total revenue' : revenueView === 'expenses' ? 'Total spend' : 'Net revenue'}
                  </p>
                  <p className="text-xl font-semibold tracking-tight text-fg">
                    {currency(revenueView === 'revenue' ? totals.revenue : revenueView === 'expenses' ? totals.expenses : totals.revenue - totals.expenses)}
                  </p>
                </div>
                <ChartLegend
                  items={
                    revenueView === 'revenue'
                      ? [
                          { label: 'Revenue', color: chartColors.brand },
                          { label: 'Expenses', color: chartColors.amber },
                          { label: 'Target', color: chartColors.slate },
                        ]
                      : revenueView === 'net'
                        ? [{ label: 'Net profit', color: chartColors.positive }]
                        : [{ label: 'Expenses', color: chartColors.amber }]
                  }
                />
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={points} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
                    <defs>
                      <linearGradient id="overviewRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.28} />
                        <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="overviewNetFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.positive} stopOpacity={0.25} />
                        <stop offset="100%" stopColor={chartColors.positive} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="overviewExpenseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.amber} stopOpacity={0.2} />
                        <stop offset="100%" stopColor={chartColors.amber} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgb(var(--line) / 0.55)" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={30} tickMargin={10} />
                    <YAxis tickFormatter={(value) => currency(Number(value), true)} tickLine={false} axisLine={false} width={56} tickCount={4} />
                    <Tooltip content={<ChartTooltip valueFormatter={(value) => currency(value)} />} cursor={{ stroke: 'rgb(var(--line))', strokeDasharray: '4 4' }} />
                    {revenueView === 'revenue' && (
                      <ReferenceLine
                        y={revenueTarget}
                        stroke={chartColors.slate}
                        strokeDasharray="4 4"
                        strokeOpacity={0.6}
                        ifOverflow="extendDomain"
                        label={{ value: 'Target', position: 'insideTopRight', fill: 'rgb(var(--faint))', fontSize: 9 }}
                      />
                    )}
                    {revenueView === 'revenue' && (
                      <>
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke={chartColors.brand} strokeWidth={2.25} fill="url(#overviewRevenueFill)" dot={false} activeDot={{ r: 3.5, strokeWidth: 2, stroke: 'rgb(var(--surface))' }} />
                        <Line type="monotone" dataKey="expenses" name="Expenses" stroke={chartColors.amber} strokeWidth={1.5} dot={false} activeDot={false} strokeDasharray="4 4" />
                      </>
                    )}
                    {revenueView === 'expenses' && (
                      <Area type="monotone" dataKey="expenses" name="Expenses" stroke={chartColors.amber} strokeWidth={2.25} fill="url(#overviewExpenseFill)" dot={false} activeDot={{ r: 3.5, strokeWidth: 2, stroke: 'rgb(var(--surface))' }} />
                    )}
                    {revenueView === 'net' && (
                      <Area type="monotone" dataKey="net" name="Net profit" stroke={chartColors.positive} strokeWidth={2.25} fill="url(#overviewNetFill)" dot={false} activeDot={{ r: 3.5, strokeWidth: 2, stroke: 'rgb(var(--surface))' }} />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <ChartStatStrip
                className="mt-4"
                items={[
                  { label: 'MRR', value: currency(48_200), hint: '+2.1%', tone: 'positive' },
                  { label: 'ARR', value: currency(578_400, true), hint: 'run rate' },
                  { label: 'Growth', value: '+18.4%', hint: 'YoY', tone: 'positive' },
                ]}
              />
            </div>
          </Card>
        )}

        {widgets.activity && (
          <Card className="flex flex-col">
            <CardHeader
              title="Activity"
              description="Latest across your workspace"
              action={
                <Link to="/notifications" className="text-[11px] font-medium text-brand hover:underline">
                  View all
                </Link>
              }
            />
            <div className="flex-1 divide-y divide-line">
              {state.notifications.slice(0, 5).map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => navigate('/notifications')}
                  className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-fg/[0.02]"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-bg text-[11px]">
                    <ActivityIcon type={notification.type} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-medium text-fg">{notification.title}</span>
                    <span className="mt-0.5 block text-[10.5px] text-faint">{timeAgo(notification.createdAt)}</span>
                  </span>
                  {!notification.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                </button>
              ))}
            </div>
            <div className="border-t border-line p-3">
              <Button variant="ghost" size="sm" className="w-full" rightIcon={<ArrowRight className="h-3 w-3" />} onClick={() => navigate('/notifications')}>
                Open notification center
              </Button>
            </div>
          </Card>
        )}

        {widgets.projects && (
          <Card className="lg:col-span-2">
            <CardHeader
              title="Top projects"
              description="Active work, ranked by completion"
              action={
                <Link to="/projects" className="text-[11px] font-medium text-brand hover:underline">
                  All projects
                </Link>
              }
            />
            <div className="divide-y divide-line">
              {activeProjects.map((project) => {
                const owner = state.members.find((member) => member.id === project.ownerId);
                const members = state.members.filter((member) => project.memberIds.includes(member.id));
                return (
                  <button
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-fg/[0.02]"
                  >
                    <span className="h-8 w-1 shrink-0 rounded-full" style={{ backgroundColor: project.color }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-[12.5px] font-medium text-fg">{project.name}</p>
                        <StatusBadge status={project.status} />
                      </div>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Progress value={project.progress} color={project.color} className="max-w-[180px]" />
                        <span className="text-[10px] font-medium tabular-nums text-muted">{project.progress}%</span>
                      </div>
                    </div>
                    <div className="hidden shrink-0 items-center gap-5 sm:flex">
                      <AvatarGroup people={members} max={3} />
                      <div className="w-20 text-right">
                        <p className="text-[10px] text-faint">Due</p>
                        <p className="text-[11px] font-medium text-fg">{formatDate(project.dueDate, { month: 'short', day: 'numeric' })}</p>
                      </div>
                      <span className="hidden w-24 truncate text-[11px] text-muted md:block">{owner?.name}</span>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-faint" />
                  </button>
                );
              })}
            </div>
          </Card>
        )}

        {widgets.traffic && (
          <Card>
            <CardHeader title="Traffic sources" description="Sessions by acquisition channel" />
            <div className="p-4">
              <div className="flex justify-center py-1">
                <Donut data={trafficSources} centerValue={number(totals.users, true)} centerLabel="visitors" size={176} thickness={20} />
              </div>
              <div className="mt-4 space-y-2">
                {trafficSources.map((source) => (
                  <div key={source.name} className="flex items-center gap-2 text-[11px]">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: source.color, boxShadow: `0 0 0 3px ${source.color}1f` }} />
                    <span className="flex-1 text-muted">{source.name}</span>
                    <span className="h-1 w-14 overflow-hidden rounded-full bg-fg/[0.06]">
                      <span className="block h-full rounded-full transition-all duration-500" style={{ width: `${source.value}%`, backgroundColor: source.color }} />
                    </span>
                    <span className="w-7 text-right font-medium tabular-nums text-fg">{source.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {widgets.performance && (
          <Card className="lg:col-span-2">
            <CardHeader
              title="Performance metrics"
              description="Product health against quarterly targets"
              action={
                <Badge variant="success" dot>
                  Healthy
                </Badge>
              }
            />
            <div className="grid gap-x-6 gap-y-4 p-4 sm:grid-cols-2">
              {performance.map((metric) => (
                <div key={metric.label}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11.5px] font-medium text-fg">{metric.label}</p>
                    <span className={cn('text-[10px] font-medium', metric.delta.startsWith('-') ? 'text-negative' : 'text-positive')}>
                      {metric.delta}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Progress value={metric.value} color={metric.value >= 75 ? '#10b981' : metric.value >= 50 ? undefined : '#f59e0b'} className="flex-1" label={metric.label} />
                    <span className="w-8 text-right text-[11px] font-semibold tabular-nums text-fg">{metric.value}%</span>
                  </div>
                  <p className="mt-1 text-[10px] text-faint">{metric.target}</p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {widgets.tasks && (
          <Card>
            <CardHeader
              title="Tasks due soon"
              description="Next up across projects"
              action={
                <Link to="/tasks" className="text-[11px] font-medium text-brand hover:underline">
                  View all
                </Link>
              }
            />
            <div className="divide-y divide-line">
              {dueTasks.map((task) => {
                const assignee = state.members.find((member) => member.id === task.assigneeId);
                const overdue = new Date(task.dueDate) < new Date();
                return (
                  <div key={task.id} className="flex items-start gap-2.5 px-4 py-2.5">
                    <button
                      aria-label={`Mark ${task.title} as done`}
                      onClick={() => {
                        updateItem('tasks', task.id, { status: 'done' });
                        toast({ title: 'Task completed', description: task.title, variant: 'success' });
                      }}
                      className="mt-0.5 text-faint transition-colors hover:text-positive"
                    >
                      <Circle className="h-4 w-4" />
                    </button>
                    <button onClick={() => navigate(`/tasks?task=${task.id}`)} className="min-w-0 flex-1 text-left">
                      <p className="truncate text-[11.5px] font-medium text-fg">{task.title}</p>
                      <p className={cn('mt-0.5 flex items-center gap-1 text-[10px]', overdue ? 'text-negative' : 'text-faint')}>
                        <CalendarDays className="h-2.5 w-2.5" />
                        {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
                        {assignee && <span className="text-faint">· {assignee.name.split(' ')[0]}</span>}
                      </p>
                    </button>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
