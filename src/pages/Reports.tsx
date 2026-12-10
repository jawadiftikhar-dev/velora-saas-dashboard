import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Download,
  FileBarChart,
  FileText,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Report } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, exportCsv, formatDate, uid } from '@/lib/utils';
import { Avatar, Badge, Button, Card, CardHeader, Field, Input, Select, StatusBadge } from '@/components/ui/primitives';
import { ConfirmDialog, Modal } from '@/components/ui/overlays';
import { PageHeader } from '@/components/ui/PageHeader';
import { ChartLegend, ChartStatStrip, ChartTooltip, chartColors } from '@/components/ui/charts';
import { DataTable, type Column } from '@/components/ui/DataTable';

const runHistory = [
  { week: 'Oct 20', runs: 14, exports: 9 },
  { week: 'Oct 27', runs: 18, exports: 12 },
  { week: 'Nov 3', runs: 11, exports: 7 },
  { week: 'Nov 10', runs: 22, exports: 16 },
  { week: 'Nov 17', runs: 19, exports: 13 },
  { week: 'Nov 24', runs: 26, exports: 19 },
  { week: 'Dec 1', runs: 31, exports: 22 },
];

const reportTypes: Report['type'][] = ['Revenue', 'Engagement', 'Customers', 'Product', 'Finance'];

export default function Reports() {
  const { state, addItem, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [newOpen, setNewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Report | null>(null);
  const [form, setForm] = useState({ name: '', type: 'Revenue' as Report['type'], schedule: 'None' as Report['schedule'] });
  const [error, setError] = useState('');

  const filtered = useMemo(
    () => state.reports.filter((report) => (typeFilter === 'all' || report.type === typeFilter) && (statusFilter === 'all' || report.status === statusFilter)),
    [state.reports, typeFilter, statusFilter],
  );

  const scheduled = state.reports.filter((report) => report.schedule !== 'None');
  const runsThisMonth = 87 + state.reports.filter((report) => report.status === 'ready').length;
  const failed = state.reports.filter((report) => report.status === 'failed').length;

  const buildRows = (type: Report['type']): Array<Record<string, unknown>> => {
    switch (type) {
      case 'Revenue':
      case 'Finance':
        return state.invoices.map((invoice) => ({
          Invoice: invoice.number,
          Amount: invoice.amount,
          Status: invoice.status,
          Issued: invoice.issuedAt,
          Due: invoice.dueAt,
          Description: invoice.description,
        }));
      case 'Customers':
        return state.customers.map((customer) => ({
          Name: customer.name,
          Email: customer.email,
          Company: customer.company,
          Plan: customer.plan,
          Status: customer.status,
          MRR: customer.mrr,
          Joined: customer.joinedAt,
        }));
      case 'Product':
        return state.products.map((product) => ({
          Product: product.name,
          Category: product.category,
          Price: product.price,
          Billing: product.billing,
          Subscribers: product.subscribers,
          Revenue: product.revenue,
        }));
      case 'Engagement':
      default:
        return [
          { Stage: 'Visited', Users: 48210, Conversion: '100%' },
          { Stage: 'Signed up', Users: 12840, Conversion: '26.6%' },
          { Stage: 'Activated', Users: 6412, Conversion: '49.9%' },
          { Stage: 'Trial started', Users: 3204, Conversion: '50.0%' },
          { Stage: 'Converted', Users: 1028, Conversion: '32.1%' },
        ];
    }
  };

  const downloadReport = (report: Report) => {
    const rows = buildRows(report.type);
    exportCsv(`${report.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`, rows);
    toast({ title: 'Report exported', description: `${report.name} · ${rows.length} rows`, variant: 'success' });
  };

  const runReport = (report: Report) => {
    if (report.status === 'running') return;
    updateItem('reports', report.id, { status: 'running' });
    toast({ title: 'Report started', description: `${report.name} is generating…`, variant: 'info' });
    window.setTimeout(() => {
      updateItem('reports', report.id, { status: 'ready', lastRun: new Date().toISOString().slice(0, 10) });
      toast({ title: 'Report ready', description: `${report.name} finished generating.`, variant: 'success' });
    }, 1500);
  };

  const columns: Column<Report>[] = [
    {
      key: 'name',
      header: 'Report',
      sortable: true,
      sortValue: (row) => row.name,
      csvValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 text-brand"><FileText className="h-3.5 w-3.5" /></span>
          <div>
            <p className="text-[12px] font-medium text-fg">{row.name}</p>
            <p className="text-[10px] text-faint">{row.type} report</p>
          </div>
        </div>
      ),
    },
    { key: 'type', header: 'Type', sortable: true, sortValue: (row) => row.type, render: (row) => <Badge variant="outline">{row.type}</Badge> },
    {
      key: 'owner',
      header: 'Owner',
      render: (row) => {
        const owner = state.members.find((member) => member.id === row.ownerId);
        return (
          <span className="flex items-center gap-1.5">
            <Avatar name={owner?.name ?? 'Unknown'} color={owner?.avatarColor} size="xs" />
            <span className="text-[11px] text-muted">{owner?.name ?? 'Unknown'}</span>
          </span>
        );
      },
    },
    { key: 'schedule', header: 'Schedule', render: (row) => <Badge variant={row.schedule === 'None' ? 'neutral' : 'brand'}>{row.schedule}</Badge> },
    {
      key: 'lastRun',
      header: 'Last run',
      sortable: true,
      sortValue: (row) => row.lastRun,
      render: (row) => <span className="whitespace-nowrap text-[11px] text-muted">{formatDate(row.lastRun, { month: 'short', day: 'numeric' })}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span className="flex items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.status === 'running' && <RefreshCw className="h-3 w-3 animate-spin text-brand" />}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      alwaysVisible: true,
      className: 'w-24 text-right',
      render: (row) => (
        <div className="flex items-center justify-end gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="Run report" disabled={row.status === 'running'} onClick={() => runReport(row)}>
            <Play className={cn('h-3.5 w-3.5', row.status === 'running' && 'opacity-40')} />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Download report" onClick={() => downloadReport(row)}>
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete report" className="text-faint hover:text-negative" onClick={() => setDeleteTarget(row)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description="Generate, schedule and export insights across your workspace."
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={() => {
                exportCsv('velora-reports.csv', state.reports.map((report) => ({ Name: report.name, Type: report.type, Schedule: report.schedule, Status: report.status, 'Last run': report.lastRun })));
                toast({ title: 'All reports exported', variant: 'success' });
              }}
            >
              Export all
            </Button>
            <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setForm({ name: '', type: 'Revenue', schedule: 'None' }); setError(''); setNewOpen(true); }}>
              New report
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Saved reports', value: String(state.reports.length), icon: <FileBarChart className="h-3.5 w-3.5" />, hint: 'Across all types' },
          { label: 'Scheduled', value: String(scheduled.length), icon: <CalendarClock className="h-3.5 w-3.5" />, hint: 'Automatic delivery' },
          { label: 'Runs this month', value: String(runsThisMonth), icon: <CheckCircle2 className="h-3.5 w-3.5" />, hint: '+18% vs last month' },
          { label: 'Failed runs', value: String(failed), icon: <AlertTriangle className="h-3.5 w-3.5" />, hint: failed ? 'Needs attention' : 'All healthy' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">{stat.label}</p>
              <span className="text-faint">{stat.icon}</span>
            </div>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-fg">{stat.value}</p>
            <p className={cn('mt-0.5 text-[10.5px]', stat.label === 'Failed runs' && failed ? 'text-warning' : 'text-faint')}>{stat.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Report activity"
            description="Runs and exports over the last 7 weeks"
            action={<Badge variant="success" dot>+24% runs</Badge>}
          />
          <div className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <ChartLegend
                items={[
                  { label: 'Runs', color: chartColors.brand },
                  { label: 'Exports', color: chartColors.sky },
                ]}
              />
              <span className="text-[9.5px] text-faint">Last 7 weeks</span>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={runHistory} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={4}>
                  <defs>
                    <linearGradient id="reportsRunsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.95} />
                      <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0.55} />
                    </linearGradient>
                    <linearGradient id="reportsExportsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={chartColors.sky} stopOpacity={0.9} />
                      <stop offset="100%" stopColor={chartColors.sky} stopOpacity={0.45} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="rgb(var(--line) / 0.55)" />
                  <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} width={44} tickCount={4} />
                  <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgb(var(--fg) / 0.03)' }} />
                  <Bar dataKey="runs" name="Runs" fill="url(#reportsRunsFill)" radius={[5, 5, 0, 0]} barSize={16} />
                  <Bar dataKey="exports" name="Exports" fill="url(#reportsExportsFill)" radius={[5, 5, 0, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ChartStatStrip
              className="mt-3"
              items={[
                { label: 'Total runs', value: String(runHistory.reduce((sum, entry) => sum + entry.runs, 0)) },
                { label: 'Exports', value: String(runHistory.reduce((sum, entry) => sum + entry.exports, 0)) },
                {
                  label: 'Export rate',
                  value: `${Math.round((runHistory.reduce((sum, entry) => sum + entry.exports, 0) / runHistory.reduce((sum, entry) => sum + entry.runs, 0)) * 100)}%`,
                  tone: 'positive',
                },
              ]}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Scheduled deliveries" description="Recurring reports" action={<CalendarClock className="h-3.5 w-3.5 text-faint" />} />
          <div className="divide-y divide-line">
            {scheduled.length === 0 ? (
              <p className="px-4 py-6 text-center text-[11px] text-muted">No scheduled reports yet.</p>
            ) : (
              scheduled.map((report) => (
                <div key={report.id} className="flex items-center gap-2 px-4 py-2.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand/10 text-brand"><FileText className="h-3 w-3" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11px] font-medium text-fg">{report.name}</p>
                    <p className="text-[9.5px] text-faint">{report.schedule} · {report.type}</p>
                  </div>
                  <StatusBadge status={report.status} />
                </div>
              ))
            )}
          </div>
          <div className="border-t border-line p-2.5">
            <Button variant="ghost" size="sm" className="w-full" leftIcon={<Plus className="h-3 w-3" />} onClick={() => { setForm({ name: '', type: 'Revenue', schedule: 'Weekly' }); setError(''); setNewOpen(true); }}>
              Schedule a report
            </Button>
          </div>
        </Card>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        pageSize={7}
        csvName="velora-reports.csv"
        searchKeys={['name', 'type']}
        searchPlaceholder="Search reports…"
        emptyTitle="No reports match"
        emptyDescription="Adjust your filters or create a new report."
        emptyAction={<Button variant="primary" size="sm" onClick={() => setNewOpen(true)}>New report</Button>}
        toolbar={
          <>
            <Select aria-label="Filter by type" wrapperClassName="w-[135px]" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="all">All types</option>
              {reportTypes.map((type) => <option key={type}>{type}</option>)}
            </Select>
            <Select aria-label="Filter by status" wrapperClassName="w-[130px]" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="ready">Ready</option>
              <option value="running">Running</option>
              <option value="failed">Failed</option>
            </Select>
          </>
        }
      />

      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="New report"
        description="Choose what to measure and how often to deliver it."
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!form.name.trim()) {
                  setError('Report name is required.');
                  return;
                }
                const owner = state.members.find((member) => member.email === state.profile.email) ?? state.members[0];
                addItem('reports', {
                  id: uid('r'),
                  name: form.name.trim(),
                  type: form.type,
                  ownerId: owner?.id ?? 'm_sarah',
                  lastRun: new Date().toISOString().slice(0, 10),
                  status: 'ready',
                  schedule: form.schedule,
                });
                setNewOpen(false);
                toast({ title: 'Report created', description: form.name, variant: 'success' });
              }}
            >
              Create report
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Report name" error={error}>
            <Input value={form.name} invalid={!!error} onChange={(event) => { setForm({ ...form, name: event.target.value }); setError(''); }} placeholder="e.g. Weekly activation funnel" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Report type">
              <Select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as Report['type'] })}>
                {reportTypes.map((type) => <option key={type}>{type}</option>)}
              </Select>
            </Field>
            <Field label="Schedule">
              <Select value={form.schedule} onChange={(event) => setForm({ ...form, schedule: event.target.value as Report['schedule'] })}>
                {['None', 'Daily', 'Weekly', 'Monthly'].map((option) => <option key={option}>{option}</option>)}
              </Select>
            </Field>
          </div>
          <div className="rounded-lg border border-line bg-bg/50 p-3 text-[11px] leading-relaxed text-muted">
            Reports are generated from live workspace data. You can run or export a report at any time from the reports table.
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('reports', deleteTarget.id);
          toast({ title: 'Report deleted', description: deleteTarget.name, variant: 'success' });
        }}
        title="Delete report"
        description={`“${deleteTarget?.name}” will no longer be available or scheduled.`}
        confirmLabel="Delete report"
      />
    </div>
  );
}
