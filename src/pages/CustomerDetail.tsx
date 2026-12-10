import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Building2,
  CalendarDays,
  Check,
  Copy,
  CreditCard,
  Download,
  Globe,
  Mail,
  MapPin,
  MoreHorizontal,
  Pencil,
  Phone,
  Send,
  ShieldCheck,
  Trash2,
  TrendingUp,
  UserRound,
  Wallet,
} from 'lucide-react';
import type { Invoice } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, downloadFile, formatDate } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Progress,
  StatusBadge,
  Textarea,
} from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { CustomerModal } from '@/components/modals/EntityModals';

const planPrices: Record<string, number> = { Free: 0, Pro: 49, Business: 149, Enterprise: 599 };
const planFeatures: Record<string, string[]> = {
  Free: ['Up to 3 projects', 'Community support', '7-day history'],
  Pro: ['Unlimited projects', 'Advanced analytics', 'Priority email support'],
  Business: ['Everything in Pro', 'SSO & audit logs', 'Dedicated success manager'],
  Enterprise: ['Everything in Business', 'Custom data retention', '99.99% uptime SLA'],
};
const healthByStatus: Record<string, { score: number; label: string }> = {
  active: { score: 92, label: 'Healthy' },
  trialing: { score: 74, label: 'Onboarding' },
  past_due: { score: 45, label: 'At risk' },
  churned: { score: 16, label: 'Churned' },
};

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const customer = state.customers.find((entry) => entry.id === id);
  const [notes, setNotes] = useState(customer?.notes ?? '');

  useEffect(() => {
    setNotes(customer?.notes ?? '');
  }, [customer?.id, customer?.notes]);

  if (!customer) {
    return (
      <div className="space-y-5">
        <PageHeader title="Customer not found" description="This account may have been deleted." backTo="/customers" backLabel="Customers" />
        <Card>
          <EmptyState
            icon={<UserRound className="h-5 w-5" />}
            title="We couldn’t find that customer"
            description="They may have been removed from your workspace."
            action={<Button variant="primary" size="sm" onClick={() => navigate('/customers')}>Back to customers</Button>}
          />
        </Card>
      </div>
    );
  }

  const invoices = state.invoices.filter((invoice) => invoice.customerId === customer.id).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
  const paidRevenue = invoices.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + invoice.amount, 0);
  const openBalance = invoices.filter((invoice) => invoice.status === 'open' || invoice.status === 'overdue').reduce((sum, invoice) => sum + invoice.amount, 0);
  const months = Math.max(0, Math.round((Date.now() - new Date(customer.joinedAt).getTime()) / (30 * 86_400_000)));
  const tenure = `${Math.floor(months / 12)}y ${months % 12}m`;
  const health = healthByStatus[customer.status] ?? healthByStatus.active;
  const healthColor = health.score >= 75 ? '#10b981' : health.score >= 50 ? '#f59e0b' : '#ef4444';

  const downloadInvoice = (invoice: Invoice) => {
    const content = [
      'VELORA, INC.',
      '548 Market Street, San Francisco, CA 94104',
      '',
      `INVOICE ${invoice.number}`,
      `Issued: ${formatDate(invoice.issuedAt)}`,
      `Due: ${formatDate(invoice.dueAt)}`,
      `Status: ${invoice.status.toUpperCase()}`,
      '',
      `Billed to: ${customer.name} <${customer.email}>`,
      customer.company ? `Company: ${customer.company}` : '',
      '',
      `Description: ${invoice.description}`,
      `Amount due: ${currency(invoice.amount)}`,
      '',
      'Thank you for your business.',
    ].join('\n');
    downloadFile(`${invoice.number}.txt`, content, 'text/plain');
    toast({ title: 'Invoice downloaded', description: invoice.number, variant: 'success' });
  };

  const activity = [
    ...invoices.map((invoice) => ({
      id: `inv-${invoice.id}`,
      title: invoice.status === 'paid' ? 'Invoice paid' : invoice.status === 'overdue' ? 'Invoice overdue' : invoice.status === 'draft' ? 'Invoice drafted' : 'Invoice issued',
      description: `${invoice.number} · ${currency(invoice.amount)}`,
      date: invoice.issuedAt,
      tone: invoice.status === 'paid' ? 'positive' : invoice.status === 'overdue' ? 'negative' : 'brand',
    })),
    {
      id: 'joined',
      title: 'Joined Velora',
      description: `Started on the ${customer.plan} plan`,
      date: customer.joinedAt,
      tone: 'brand',
    },
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const nextInvoice = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);

  return (
    <div className="space-y-5">
      <PageHeader
        backTo="/customers"
        backLabel="Customers"
        eyebrow={customer.company}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <Avatar name={customer.name} color={customer.avatarColor} size="lg" />
            {customer.name}
            <StatusBadge status={customer.status} />
          </span>
        }
        description={`${customer.email}${customer.country ? ` · ${customer.country}` : ''}`}
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Send className="h-3.5 w-3.5" />}
              onClick={() => {
                window.location.href = `mailto:${customer.email}?subject=Hello from Velora`;
              }}
            >
              Send email
            </Button>
            <Button variant="primary" leftIcon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setEditOpen(true)}>
              Edit customer
            </Button>
            <Dropdown
              width="w-44"
              trigger={
                <Button variant="secondary" size="icon" aria-label="Customer actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            >
              <MenuItem
                icon={<Copy className="h-3.5 w-3.5" />}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(customer.email);
                    toast({ title: 'Email copied', variant: 'success' });
                  } catch {
                    toast({ title: 'Could not copy email', variant: 'error' });
                  }
                }}
              >
                Copy email
              </MenuItem>
              <MenuItem icon={<CreditCard className="h-3.5 w-3.5" />} onClick={() => navigate('/billing')}>View billing</MenuItem>
              <MenuSeparator />
              <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteOpen(true)}>Delete customer</MenuItem>
            </Dropdown>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Monthly revenue', value: currency(customer.mrr), icon: <Wallet className="h-3.5 w-3.5" />, hint: `${customer.plan} plan` },
          { label: 'Paid revenue', value: currency(paidRevenue), icon: <TrendingUp className="h-3.5 w-3.5" />, hint: `${invoices.filter((invoice) => invoice.status === 'paid').length} invoices` },
          { label: 'Open balance', value: currency(openBalance), icon: <CreditCard className="h-3.5 w-3.5" />, hint: `${invoices.filter((invoice) => invoice.status !== 'paid').length} outstanding` },
          { label: 'Customer since', value: tenure, icon: <CalendarDays className="h-3.5 w-3.5" />, hint: formatDate(customer.joinedAt) },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">{stat.label}</p>
              <span className="text-faint">{stat.icon}</span>
            </div>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-fg">{stat.value}</p>
            <p className="mt-1 text-[10.5px] text-faint">{stat.hint}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader title="Account details" description="Contact and billing information" action={<Badge variant="outline">{customer.plan}</Badge>} />
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              {[
                { icon: <Mail className="h-3.5 w-3.5" />, label: 'Email', value: customer.email },
                { icon: <Phone className="h-3.5 w-3.5" />, label: 'Phone', value: customer.phone || 'Not provided' },
                { icon: <Globe className="h-3.5 w-3.5" />, label: 'Website', value: customer.website || 'Not provided' },
                { icon: <MapPin className="h-3.5 w-3.5" />, label: 'Country', value: customer.country || 'Unknown' },
                { icon: <Building2 className="h-3.5 w-3.5" />, label: 'Company', value: customer.company },
                { icon: <CalendarDays className="h-3.5 w-3.5" />, label: 'Joined', value: formatDate(customer.joinedAt) },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-bg text-muted">{item.icon}</span>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wide text-faint">{item.label}</p>
                    <p className="truncate text-[12px] font-medium text-fg">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Notes"
              description="Internal context visible to your team"
              action={
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={notes === customer.notes}
                  onClick={() => {
                    updateItem('customers', customer.id, { notes });
                    toast({ title: 'Notes saved', variant: 'success' });
                  }}
                >
                  Save notes
                </Button>
              }
            />
            <div className="p-4">
              <Textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add context about this customer…" />
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Invoices"
              description="Billing history for this customer"
              action={<Link to="/billing" className="text-[11px] font-medium text-brand hover:underline">Billing overview</Link>}
            />
            {invoices.length === 0 ? (
              <EmptyState icon={<CreditCard className="h-5 w-5" />} title="No invoices yet" description="Invoices will appear here once this customer is billed." />
            ) : (
              <div className="divide-y divide-line">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11.5px] font-medium text-fg">{invoice.number}</span>
                      <span className="block text-[10px] text-faint">{formatDate(invoice.issuedAt)} · {invoice.description}</span>
                    </span>
                    <span className="text-[11.5px] font-medium tabular-nums text-fg">{currency(invoice.amount)}</span>
                    <StatusBadge status={invoice.status} />
                    <Button variant="ghost" size="icon-sm" aria-label={`Download ${invoice.number}`} onClick={() => downloadInvoice(invoice)}>
                      <Download className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Subscription" description="Current plan and renewal" />
            <div className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <Badge variant="brand">{customer.plan}</Badge>
                <span className="text-lg font-semibold text-fg">{currency(customer.mrr)}<span className="text-[10px] font-normal text-muted">/mo</span></span>
              </div>
              <p className="text-[10.5px] text-muted">List price {currency(planPrices[customer.plan] ?? 0)}/mo · custom agreement applies.</p>
              <ul className="space-y-1.5">
                {(planFeatures[customer.plan] ?? planFeatures.Pro).map((feature) => (
                  <li key={feature} className="flex items-center gap-1.5 text-[11px] text-muted">
                    <Check className="h-3 w-3 text-positive" /> {feature}
                  </li>
                ))}
              </ul>
              <div className="rounded-lg border border-line bg-bg/50 px-3 py-2 text-[11px]">
                <div className="flex justify-between py-0.5"><span className="text-muted">Next invoice</span><span className="font-medium text-fg">{formatDate(nextInvoice.toISOString())}</span></div>
                <div className="flex justify-between py-0.5"><span className="text-muted">Billing cycle</span><span className="font-medium text-fg">Monthly</span></div>
              </div>
              <Button variant="primary" className="w-full" onClick={() => navigate('/billing')}>Manage subscription</Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Account health" description="Engagement and payment signals" action={<Badge variant={health.score >= 75 ? 'success' : health.score >= 50 ? 'warning' : 'danger'}>{health.label}</Badge>} />
            <div className="p-4">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight text-fg">{health.score}</span>
                <span className="text-[11px] text-muted">/ 100 health score</span>
              </div>
              <Progress value={health.score} color={healthColor} className="mt-2" />
              <div className="mt-4 space-y-3">
                {[
                  { label: 'Product engagement', value: Math.min(100, health.score + 4) },
                  { label: 'Payment reliability', value: customer.status === 'past_due' ? 32 : customer.status === 'churned' ? 8 : 96 },
                  { label: 'Support sentiment', value: Math.max(20, health.score - 6) },
                ].map((signal) => (
                  <div key={signal.label}>
                    <div className="flex justify-between text-[10.5px]">
                      <span className="text-muted">{signal.label}</span>
                      <span className="font-medium text-fg">{signal.value}%</span>
                    </div>
                    <Progress value={signal.value} className="mt-1" size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Recent activity" description="Latest account events" />
            <div className="p-4">
              <div className="space-y-0">
                {activity.slice(0, 5).map((item, index) => (
                  <div key={item.id} className="relative flex gap-2.5 pb-4 last:pb-0">
                    {index < Math.min(activity.length, 5) - 1 && <span className="absolute left-[11px] top-6 h-full w-px bg-line" />}
                    <span
                      className={cn(
                        'relative z-10 mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border text-[9px]',
                        item.tone === 'positive'
                          ? 'border-positive/30 bg-positive/10 text-positive'
                          : item.tone === 'negative'
                            ? 'border-negative/30 bg-negative/10 text-negative'
                            : 'border-brand/30 bg-brand/10 text-brand',
                      )}
                    >
                      {item.tone === 'positive' ? <Check className="h-2.5 w-2.5" /> : item.tone === 'negative' ? <CreditCard className="h-2.5 w-2.5" /> : <ShieldCheck className="h-2.5 w-2.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-fg">{item.title}</p>
                      <p className="truncate text-[10px] text-muted">{item.description}</p>
                      <p className="text-[9.5px] text-faint">{formatDate(item.date)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <CustomerModal open={editOpen} onClose={() => setEditOpen(false)} customer={customer} />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          removeItem('customers', customer.id);
          toast({ title: 'Customer deleted', description: customer.name, variant: 'success' });
          navigate('/customers');
        }}
        title="Delete customer"
        description={`“${customer.name}” will be permanently removed. Their invoices stay in billing history.`}
        confirmLabel="Delete customer"
      />
    </div>
  );
}
