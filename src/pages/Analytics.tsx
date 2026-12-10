import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Globe,
  MousePointerClick,
  RefreshCw,
  Timer,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useToast } from '@/store/ToastProvider';
import { cn, exportCsv, number, percent } from '@/lib/utils';
import { Badge, Button, Card, CardHeader, Progress, Select, Switch } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/PageHeader';
import { DateRangePicker, defaultDateRange, type DateRange } from '@/components/ui/DateRangePicker';
import { ChartLegend, ChartStatStrip, ChartTooltip, Donut, Sparkline, chartColors } from '@/components/ui/charts';
import { DataTable, type Column } from '@/components/ui/DataTable';

interface PageRow {
  id: string;
  page: string;
  views: number;
  visitors: number;
  avgTime: string;
  bounce: number;
  source: string;
  device: 'Desktop' | 'Mobile' | 'Tablet';
}

const pageRows: PageRow[] = [
  { id: 'pg_1', page: '/', views: 18_420, visitors: 12_806, avgTime: '2m 14s', bounce: 32, source: 'Direct', device: 'Desktop' },
  { id: 'pg_2', page: '/pricing', views: 11_260, visitors: 8_942, avgTime: '1m 48s', bounce: 28, source: 'Organic search', device: 'Desktop' },
  { id: 'pg_3', page: '/docs/getting-started', views: 9_840, visitors: 6_120, avgTime: '4m 32s', bounce: 18, source: 'Organic search', device: 'Desktop' },
  { id: 'pg_4', page: '/blog/scaling-saas', views: 7_412, visitors: 5_308, avgTime: '3m 06s', bounce: 44, source: 'Referrals', device: 'Mobile' },
  { id: 'pg_5', page: '/changelog', views: 5_908, visitors: 4_112, avgTime: '2m 41s', bounce: 36, source: 'Direct', device: 'Desktop' },
  { id: 'pg_6', page: '/integrations', views: 5_102, visitors: 3_824, avgTime: '1m 56s', bounce: 41, source: 'Social', device: 'Mobile' },
  { id: 'pg_7', page: '/login', views: 4_886, visitors: 4_201, avgTime: '0m 52s', bounce: 12, source: 'Email', device: 'Desktop' },
  { id: 'pg_8', page: '/dashboard', views: 4_220, visitors: 2_980, avgTime: '6m 18s', bounce: 9, source: 'Direct', device: 'Desktop' },
  { id: 'pg_9', page: '/help', views: 3_640, visitors: 2_410, avgTime: '2m 02s', bounce: 38, source: 'Organic search', device: 'Tablet' },
  { id: 'pg_10', page: '/careers', views: 2_890, visitors: 2_188, avgTime: '1m 31s', bounce: 48, source: 'Social', device: 'Mobile' },
];

const channels = [
  { name: 'Organic search', sessions: 18_240, conversion: 4.8, color: chartColors.sky },
  { name: 'Direct', sessions: 14_120, conversion: 6.2, color: chartColors.brand },
  { name: 'Referrals', sessions: 8_640, conversion: 3.4, color: chartColors.emerald },
  { name: 'Social', sessions: 6_210, conversion: 1.9, color: chartColors.pink },
  { name: 'Email', sessions: 4_020, conversion: 7.1, color: chartColors.amber },
];

const devices = [
  { name: 'Desktop', value: 58, color: chartColors.brand },
  { name: 'Mobile', value: 31, color: chartColors.sky },
  { name: 'Tablet', value: 11, color: chartColors.amber },
];

const funnelStages = [
  { label: 'Visited', value: 48_210 },
  { label: 'Signed up', value: 12_840 },
  { label: 'Activated', value: 6_412 },
  { label: 'Trial started', value: 3_204 },
  { label: 'Converted', value: 1_028 },
];

function buildDailySessions() {
  const today = new Date();
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (364 - index));
    const visitors = Math.round(3100 + index * 6.2 + Math.sin(index / 4) * 380 + Math.cos(index / 11) * 240);
    return {
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      visitors,
      sessions: Math.round(visitors * 1.42),
      signups: Math.round(visitors * 0.046),
      bounce: Number((39 - index * 0.008 + Math.sin(index / 8) * 3).toFixed(1)),
      duration: Math.round(108 + Math.sin(index / 5) * 22 + index * 0.04),
    };
  });
}

function Delta({ value, invert }: { value: number; invert?: boolean }) {
  const good = invert ? value <= 0 : value >= 0;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-[10px] font-semibold', good ? 'text-positive' : 'text-negative')}>
      {value >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {percent(value)}
    </span>
  );
}

function MetricCard({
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
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{label}</p>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fg/[0.04] text-muted">{icon}</span>
      </div>
      <div className="mt-2 flex items-end justify-between gap-2">
        <div>
          <p className="text-2xl font-semibold tracking-tight text-fg tabular-nums">{value}</p>
          <div className="mt-1 flex items-center gap-1">
            <Delta value={change} invert={invert} />
            <span className="text-[10px] text-faint">vs previous period</span>
          </div>
        </div>
        <Sparkline data={data} color={color} className="h-10 w-20" />
      </div>
    </Card>
  );
}

export default function Analytics() {
  const { toast } = useToast();
  const [range, setRange] = useState<DateRange>(defaultDateRange);
  const [metric, setMetric] = useState<'visitors' | 'sessions' | 'signups'>('visitors');
  const [compare, setCompare] = useState(true);
  const [source, setSource] = useState('all');
  const [device, setDevice] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const daily = useMemo(() => buildDailySessions(), []);
  const filtered = useMemo(() => daily.slice(-Math.min(range.days ?? 365, 365)), [daily, range.days]);

  const points = useMemo(() => {
    const chunk = Math.max(1, Math.ceil(filtered.length / 30));
    const result: Array<Record<string, number | string>> = [];
    for (let index = 0; index < filtered.length; index += chunk) {
      const slice = filtered.slice(index, index + chunk);
      const last = slice[slice.length - 1];
      result.push({
        label: slice[0].label,
        visitors: slice.reduce((sum, item) => sum + item.visitors, 0),
        sessions: slice.reduce((sum, item) => sum + item.sessions, 0),
        signups: slice.reduce((sum, item) => sum + item.signups, 0),
        bounce: last.bounce,
        duration: last.duration,
        previous: Math.round(
          slice.reduce((sum, item, itemIndex) => sum + item[metric] * (0.84 + Math.sin((index + itemIndex) / 6) * 0.05), 0),
        ),
      });
    }
    return result;
  }, [filtered, metric]);

  const kpis = useMemo(() => {
    const visitors = filtered.reduce((sum, item) => sum + item.visitors, 0);
    const sessions = filtered.reduce((sum, item) => sum + item.sessions, 0);
    const bounce = filtered.reduce((sum, item) => sum + item.bounce, 0) / Math.max(filtered.length, 1);
    const duration = filtered.reduce((sum, item) => sum + item.duration, 0) / Math.max(filtered.length, 1);
    const half = Math.floor(filtered.length / 2) || 1;
    const previousVisitors = filtered.slice(0, half).reduce((sum, item) => sum + item.visitors, 0);
    const currentVisitors = filtered.slice(half).reduce((sum, item) => sum + item.visitors, 0);
    const previousSessions = filtered.slice(0, half).reduce((sum, item) => sum + item.sessions, 0);
    const currentSessions = filtered.slice(half).reduce((sum, item) => sum + item.sessions, 0);
    return {
      visitors,
      sessions,
      bounce,
      duration: `${Math.floor(duration / 60)}m ${Math.round(duration % 60)}s`,
      visitorsChange: previousVisitors ? ((currentVisitors - previousVisitors) / previousVisitors) * 100 : 0,
      sessionsChange: previousSessions ? ((currentSessions - previousSessions) / previousSessions) * 100 : 0,
      bounceChange: -3.4,
      durationChange: 6.8,
    };
  }, [filtered]);

  const filteredPages = useMemo(
    () =>
      pageRows.filter(
        (row) =>
          (source === 'all' || row.source === source) && (device === 'all' || row.device === device),
      ),
    [source, device],
  );

  const pageColumns: Column<PageRow>[] = [
    {
      key: 'page',
      header: 'Page',
      sortable: true,
      sortValue: (row) => row.page,
      csvValue: (row) => row.page,
      render: (row) => (
        <span className="flex items-center gap-2">
          <Globe className="h-3.5 w-3.5 shrink-0 text-faint" />
          <span className="truncate font-medium text-fg">{row.page}</span>
        </span>
      ),
    },
    { key: 'views', header: 'Views', sortable: true, sortValue: (row) => row.views, render: (row) => <span className="tabular-nums text-muted">{number(row.views)}</span> },
    { key: 'visitors', header: 'Visitors', sortable: true, sortValue: (row) => row.visitors, render: (row) => <span className="tabular-nums text-muted">{number(row.visitors)}</span> },
    { key: 'avgTime', header: 'Avg. time', render: (row) => <span className="tabular-nums text-muted">{row.avgTime}</span> },
    {
      key: 'bounce',
      header: 'Bounce',
      sortable: true,
      sortValue: (row) => row.bounce,
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Progress value={row.bounce} className="w-12" />
          <span className="text-[11px] tabular-nums text-muted">{row.bounce}%</span>
        </div>
      ),
    },
    { key: 'source', header: 'Source', render: (row) => <Badge variant="outline">{row.source}</Badge> },
    { key: 'device', header: 'Device', render: (row) => <span className="text-[11px] text-muted">{row.device}</span> },
  ];

  const cohorts = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, row) => ({
      month,
      users: 1240 + row * 138,
      values: Array.from({ length: 6 }, (_, col) =>
        col === 0 ? 100 : Math.max(9, Math.round(70 - col * 10.5 + Math.sin(row + col) * 5)),
      ),
    }));
  }, []);

  const chartData = points.map((point) => ({
    label: point.label as string,
    current: Number(point[metric]),
    previous: compare ? Number(point.previous) : undefined,
  }));

  const metricLabel = metric === 'visitors' ? 'Visitors' : metric === 'sessions' ? 'Sessions' : 'Sign-ups';
  const chartValues = chartData.map((entry) => entry.current);
  const chartStats = {
    total: chartValues.reduce((sum, value) => sum + value, 0),
    average: Math.round(chartValues.reduce((sum, value) => sum + value, 0) / Math.max(chartValues.length, 1)),
    peak: Math.max(...chartValues, 0),
  };

  const refresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      toast({ title: 'Analytics refreshed', description: 'Your data is up to date.', variant: 'success' });
    }, 900);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics"
        description="Understand how people discover, engage with and convert in your product."
        actions={
          <>
            <DateRangePicker value={range} onChange={setRange} />
            <Button
              variant="secondary"
              leftIcon={<RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />}
              onClick={refresh}
              disabled={refreshing}
            >
              Refresh
            </Button>
            <Button
              variant="primary"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                exportCsv('velora-analytics.csv', chartData.map((row) => ({ Period: row.label, [metricLabel]: row.current, Previous: row.previous ?? '' })));
                toast({ title: 'Analytics exported', description: `${metricLabel} data was downloaded as CSV.`, variant: 'success' });
              }}
            >
              Export
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Visitors"
          value={number(kpis.visitors, true)}
          change={kpis.visitorsChange}
          icon={<Users className="h-3.5 w-3.5" />}
          data={points.map((point) => Number(point.visitors))}
          color={chartColors.brand}
        />
        <MetricCard
          label="Sessions"
          value={number(kpis.sessions, true)}
          change={kpis.sessionsChange}
          icon={<MousePointerClick className="h-3.5 w-3.5" />}
          data={points.map((point) => Number(point.sessions))}
          color={chartColors.sky}
        />
        <MetricCard
          label="Bounce rate"
          value={`${kpis.bounce.toFixed(1)}%`}
          change={kpis.bounceChange}
          icon={<Activity className="h-3.5 w-3.5" />}
          data={points.map((point) => Number(point.bounce))}
          color={chartColors.amber}
          invert
        />
        <MetricCard
          label="Avg. session"
          value={kpis.duration}
          change={kpis.durationChange}
          icon={<Timer className="h-3.5 w-3.5" />}
          data={points.map((point) => Number(point.duration))}
          color={chartColors.emerald}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Audience growth"
            description={`${metricLabel} over the selected period${compare ? ' · compared with previous period' : ''}`}
            action={
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
                  {(['visitors', 'sessions', 'signups'] as const).map((option) => (
                    <button
                      key={option}
                      onClick={() => setMetric(option)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-all',
                        metric === option ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
                      )}
                    >
                      {option === 'signups' ? 'Sign-ups' : option}
                    </button>
                  ))}
                </div>
              </div>
            }
          />
          <div className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ChartLegend
                  items={[
                    { label: 'Current', color: chartColors.brand },
                    ...(compare ? [{ label: 'Previous', color: chartColors.slate }] : []),
                  ]}
                />
              </div>
              <label className="flex items-center gap-2 text-[11px] text-muted">
                Compare
                <Switch checked={compare} onChange={setCompare} label="Compare with previous period" />
              </label>
            </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="analyticsCurrentFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.32} />
                        <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgb(var(--line) / 0.55)" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={30} tickMargin={10} />
                    <YAxis tickFormatter={(value) => number(Number(value), true)} tickLine={false} axisLine={false} width={52} tickCount={4} />
                    <Tooltip content={<ChartTooltip valueFormatter={(value) => number(value)} />} cursor={{ stroke: 'rgb(var(--line))', strokeDasharray: '4 4' }} />
                    <Area type="monotone" dataKey="current" name={metricLabel} stroke={chartColors.brand} strokeWidth={2.25} fill="url(#analyticsCurrentFill)" dot={false} activeDot={{ r: 3.5, strokeWidth: 2, stroke: 'rgb(var(--surface))' }} />
                    {compare && <Line type="monotone" dataKey="previous" name="Previous period" stroke={chartColors.slate} strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={false} />}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <ChartStatStrip
                className="mt-3"
                items={[
                  { label: 'Total', value: number(chartStats.total, true) },
                  { label: 'Avg / point', value: number(chartStats.average, true) },
                  { label: 'Peak', value: number(chartStats.peak, true), tone: 'positive' },
                ]}
              />
          </div>
        </Card>

        <Card>
          <CardHeader title="Devices" description="Share of sessions" />
          <div className="p-4">
            <div className="flex justify-center py-1">
              <Donut data={devices} centerValue={number(kpis.sessions, true)} centerLabel="sessions" size={168} thickness={19} />
            </div>
            <div className="mt-3 space-y-2.5">
              {devices.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2 text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry.color, boxShadow: `0 0 0 3px ${entry.color}1f` }} />
                  <span className="flex-1 text-muted">{entry.name}</span>
                  <span className="h-1 w-12 overflow-hidden rounded-full bg-fg/[0.06]">
                    <span className="block h-full rounded-full" style={{ width: `${entry.value}%`, backgroundColor: entry.color }} />
                  </span>
                  <span className="w-7 text-right font-medium tabular-nums text-fg">{entry.value}%</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-lg border border-line bg-bg/60 px-3 py-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-positive opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-positive" />
                </span>
                Live right now
              </span>
              <span className="text-[12px] font-semibold text-fg">284 visitors</span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Retention cohorts"
            description="Weekly retention by signup cohort"
            action={<Badge variant="brand">Last 6 cohorts</Badge>}
          />
          <div className="p-4">
            <div className="grid grid-cols-[48px_repeat(6,1fr)_48px] gap-1 text-[10px]">
              <span className="pb-1 text-faint">Cohort</span>
              {[0, 1, 2, 3, 4, 5].map((week) => (
                <span key={week} className="pb-1 text-center text-faint">W{week}</span>
              ))}
              <span className="pb-1 text-right text-faint">Users</span>
              {cohorts.map((cohort) => (
                <div key={cohort.month} className="contents">
                  <span className="flex items-center text-[11px] font-medium text-muted">{cohort.month}</span>
                  {cohort.values.map((value, index) => (
                    <div
                      key={index}
                      role="img"
                      aria-label={`${cohort.month} cohort, week ${index}: ${value}% retained`}
                      title={`${cohort.month} cohort · week ${index}: ${value}% retained`}
                      className="flex h-8 cursor-default items-center justify-center rounded-[4px] text-[10px] font-semibold tabular-nums transition-transform hover:scale-[1.04]"
                      style={{
                        backgroundColor: `rgb(var(--brand) / ${(value / 100) * 0.55 + 0.05})`,
                        color: 'rgb(var(--fg))',
                      }}
                    >
                      {value}%
                    </div>
                  ))}
                  <span className="flex items-center justify-end text-[10px] tabular-nums text-faint">{number(cohort.users)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-[9px] text-faint">
              <span>Low</span>
              <span className="h-1.5 max-w-[180px] flex-1 rounded-full" style={{ background: 'linear-gradient(to right, rgb(var(--brand) / 0.08), rgb(var(--brand) / 0.6))' }} />
              <span>High retention</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Conversion funnel" description="Visitor to customer" />
          <div className="space-y-3.5 p-4">
            {funnelStages.map((stage, index) => {
              const width = (stage.value / funnelStages[0].value) * 100;
              const stepRate = index === 0 ? 100 : (stage.value / funnelStages[index - 1].value) * 100;
              return (
                <div key={stage.label} className="group">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-fg">{stage.label}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="tabular-nums text-muted">{number(stage.value)}</span>
                      {index > 0 && (
                        <span className="rounded-full bg-fg/[0.05] px-1.5 py-0.5 text-[8.5px] font-semibold text-muted">
                          {stepRate.toFixed(1)}%
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-6 w-full overflow-hidden rounded-lg bg-fg/[0.04]">
                    <div
                      className="h-full rounded-lg transition-all duration-500 group-hover:brightness-110"
                      style={{
                        width: `${Math.max(width, 10)}%`,
                        background: `linear-gradient(90deg, rgb(var(--brand) / ${0.9 - index * 0.12}), rgb(var(--brand) / ${0.5 - index * 0.06}))`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="mt-1 flex items-center justify-between rounded-lg bg-positive/5 px-3 py-2 text-[11px]">
              <span className="text-muted">Overall conversion</span>
              <span className="font-semibold text-positive">
                {((funnelStages[funnelStages.length - 1].value / funnelStages[0].value) * 100).toFixed(2)}%
              </span>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader title="Channels" description="Sessions and conversion by source" />
          <div className="p-4">
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={channels} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={88} tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
                  <Tooltip content={<ChartTooltip valueFormatter={(value) => number(value)} />} cursor={{ fill: 'rgb(var(--fg) / 0.03)' }} />
                  <Bar dataKey="sessions" name="Sessions" radius={[0, 6, 6, 0]} barSize={16} background={{ fill: 'rgb(var(--fg) / 0.035)' }}>
                    {channels.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5 border-t border-line pt-3">
              {channels.map((channel) => (
                <div key={channel.name} className="flex items-center justify-between text-[10.5px]">
                  <span className="flex items-center gap-1.5 text-muted">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: channel.color }} />
                    {channel.name}
                  </span>
                  <span className="font-medium text-fg">{channel.conversion}% <span className="font-normal text-faint">conv.</span></span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <DataTable
            data={filteredPages}
            columns={pageColumns}
            pageSize={5}
            searchKeys={['page', 'source', 'device']}
            searchPlaceholder="Search pages…"
            csvName="velora-top-pages.csv"
            emptyTitle="No pages match these filters"
            emptyDescription="Try another traffic source or device."
            toolbar={
              <>
                <Select aria-label="Filter by source" wrapperClassName="w-[140px]" value={source} onChange={(event) => setSource(event.target.value)}>
                  <option value="all">All sources</option>
                  {['Direct', 'Organic search', 'Referrals', 'Social', 'Email'].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </Select>
                <Select aria-label="Filter by device" wrapperClassName="w-[130px]" value={device} onChange={(event) => setDevice(event.target.value)}>
                  <option value="all">All devices</option>
                  <option>Desktop</option>
                  <option>Mobile</option>
                  <option>Tablet</option>
                </Select>
                {(source !== 'all' || device !== 'all') && (
                  <Button variant="ghost" size="sm" onClick={() => { setSource('all'); setDevice('all'); }}>
                    Clear
                  </Button>
                )}
              </>
            }
          />
        </div>
      </div>
    </div>
  );
}
