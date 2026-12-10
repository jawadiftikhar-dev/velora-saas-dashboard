import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  CreditCard,
  Download,
  FilePlus2,
  FileText,
  HardDrive,
  KeyRound,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import type { Invoice, Plan } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, downloadFile, formatDate, useLocalStorage } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  Progress,
  Select,
  StatusBadge,
} from '@/components/ui/primitives';
import { ConfirmDialog, Modal } from '@/components/ui/overlays';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable, type Column } from '@/components/ui/DataTable';

const planPrices: Record<Plan, number> = { Free: 0, Pro: 49, Business: 149, Enterprise: 599 };
const planFeatures: Record<Plan, string[]> = {
  Free: ['Up to 3 members', 'Basic projects', 'Community support'],
  Pro: ['Unlimited projects', 'Advanced analytics', 'Priority support'],
  Business: ['SSO & audit logs', 'Custom roles', 'Dedicated manager'],
  Enterprise: ['Custom retention', '99.99% SLA', 'Security reviews'],
};
const plans: Plan[] = ['Free', 'Pro', 'Business', 'Enterprise'];

interface PaymentMethod {
  brand: string;
  last4: string;
  expiry: string;
  name: string;
}

export default function Billing() {
  const { state, update, updateItem, addItem } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [planTarget, setPlanTarget] = useState<Plan | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [payment, setPayment] = useLocalStorage<PaymentMethod>('velora-payment-method', {
    brand: 'Visa',
    last4: '4242',
    expiry: '08/28',
    name: 'Sarah Chen',
  });
  const [paymentForm, setPaymentForm] = useState(payment);
  const [paymentErrors, setPaymentErrors] = useState<Record<string, string>>({});
  const [invoiceForm, setInvoiceForm] = useState({
    customerId: state.customers[0]?.id ?? '',
    amount: '149',
    description: 'Business plan · monthly',
    status: 'draft',
    dueAt: new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10),
  });
  const [invoiceErrors, setInvoiceErrors] = useState<Record<string, string>>({});

  const currentPlan = state.workspace.plan;
  const renewal = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1);
  const seatsUsed = state.members.length;

  const usage = [
    { label: 'Team seats', used: seatsUsed, limit: 10, display: `${seatsUsed} of 10`, icon: <Users className="h-3.5 w-3.5" />, action: () => navigate('/settings/workspace') },
    { label: 'API requests', used: 62_400, limit: 100_000, display: '62.4k of 100k', icon: <KeyRound className="h-3.5 w-3.5" />, action: () => navigate('/settings/security') },
    { label: 'Storage', used: 3.2, limit: 10, display: '3.2 GB of 10 GB', icon: <HardDrive className="h-3.5 w-3.5" />, action: () => toast({ title: 'Storage details', description: 'Files, exports and backups count toward storage.', variant: 'info' }) },
    { label: 'Projects', used: state.projects.length, limit: 50, display: `${state.projects.length} of 50`, icon: <FileText className="h-3.5 w-3.5" />, action: () => navigate('/projects') },
  ];

  const downloadInvoice = (invoice: Invoice) => {
    const customer = state.customers.find((entry) => entry.id === invoice.customerId);
    downloadFile(
      `${invoice.number}.txt`,
      [
        'VELORA, INC.',
        `INVOICE ${invoice.number}`,
        `Issued: ${formatDate(invoice.issuedAt)}`,
        `Due: ${formatDate(invoice.dueAt)}`,
        `Status: ${invoice.status.toUpperCase()}`,
        `Customer: ${customer?.name ?? 'Unknown'} <${customer?.email ?? ''}>`,
        `Description: ${invoice.description}`,
        `Amount: ${currency(invoice.amount)}`,
      ].join('\n'),
      'text/plain',
    );
    toast({ title: 'Invoice downloaded', description: invoice.number, variant: 'success' });
  };

  const columns: Column<Invoice>[] = [
    {
      key: 'number',
      header: 'Invoice',
      sortable: true,
      sortValue: (row) => row.number,
      csvValue: (row) => row.number,
      render: (row) => (
        <span className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fg/[0.04] text-muted"><FileText className="h-3.5 w-3.5" /></span>
          <span>
            <span className="block text-[11.5px] font-medium text-fg">{row.number}</span>
            <span className="block max-w-[180px] truncate text-[10px] text-faint">{row.description}</span>
          </span>
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => {
        const customer = state.customers.find((entry) => entry.id === row.customerId);
        return (
          <span className="flex items-center gap-1.5">
            <Avatar name={customer?.name ?? 'Unknown'} color={customer?.avatarColor} size="xs" />
            <span className="text-[11px] text-muted">{customer?.name ?? 'Unknown'}</span>
          </span>
        );
      },
    },
    {
      key: 'amount',
      header: 'Amount',
      sortable: true,
      sortValue: (row) => row.amount,
      render: (row) => <span className="text-[11.5px] font-medium tabular-nums text-fg">{currency(row.amount)}</span>,
    },
    { key: 'status', header: 'Status', sortable: true, sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'issuedAt',
      header: 'Issued',
      sortable: true,
      sortValue: (row) => row.issuedAt,
      render: (row) => <span className="whitespace-nowrap text-[11px] text-muted">{formatDate(row.issuedAt, { month: 'short', day: 'numeric' })}</span>,
    },
    {
      key: 'dueAt',
      header: 'Due',
      render: (row) => <span className="whitespace-nowrap text-[11px] text-muted">{formatDate(row.dueAt, { month: 'short', day: 'numeric' })}</span>,
    },
    {
      key: 'actions',
      header: '',
      alwaysVisible: true,
      className: 'w-10 text-right',
      render: (row) => (
        <Button variant="ghost" size="icon-sm" aria-label={`Download ${row.number}`} onClick={() => downloadInvoice(row)}>
          <Download className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Billing & subscriptions"
        description="Manage your plan, payment method and invoice history."
        actions={
          <>
            <Button variant="secondary" leftIcon={<CreditCard className="h-3.5 w-3.5" />} onClick={() => { setPaymentForm(payment); setPaymentErrors({}); setPaymentOpen(true); }}>
              Payment method
            </Button>
            <Button variant="primary" leftIcon={<FilePlus2 className="h-3.5 w-3.5" />} onClick={() => setInvoiceOpen(true)}>
              New invoice
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="relative overflow-hidden p-5 lg:col-span-2">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/10 blur-2xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="brand" dot>{currentPlan} plan</Badge>
                <Badge variant="success">Active</Badge>
              </div>
              <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-fg">
                {currency(planPrices[currentPlan])}<span className="text-[12px] font-normal text-muted"> / month</span>
              </h2>
              <p className="mt-1 text-[11.5px] text-muted">
                Renews on {formatDate(renewal.toISOString(), { month: 'long', day: 'numeric', year: 'numeric' })} · {seatsUsed} seats in use
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" size="sm" leftIcon={<Sparkles className="h-3 w-3" />} onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                  Change plan
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setPlanTarget('Free')}>Cancel subscription</Button>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-bg/50 p-3.5">
              <p className="text-[10px] uppercase tracking-wide text-faint">Next invoice</p>
              <p className="mt-0.5 text-lg font-semibold text-fg">{currency(planPrices[currentPlan])}</p>
              <p className="text-[10px] text-muted">due {formatDate(renewal.toISOString(), { month: 'short', day: 'numeric' })}</p>
              <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
                <CreditCard className="h-3 w-3" /> {payment.brand} ···· {payment.last4}
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Payment method" description="Used for all invoices" />
          <div className="p-4">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#1e1b4b] via-[#312e81] to-[#4c1d95] p-4 text-white shadow-lg">
              <div className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/10 blur-xl" />
              <div className="flex items-center justify-between">
                <CreditCard className="h-5 w-5 opacity-80" />
                <span className="text-[11px] font-semibold tracking-wide">{payment.brand}</span>
              </div>
              <p className="mt-5 font-mono text-[15px] tracking-[0.16em]">•••• •••• •••• {payment.last4}</p>
              <div className="mt-3 flex items-end justify-between text-[9.5px] uppercase tracking-wide opacity-80">
                <span>{payment.name}</span>
                <span>{payment.expiry}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px]">
              <span className="text-muted">Billing email</span>
              <span className="max-w-[160px] truncate font-medium text-fg">{state.profile.email}</span>
            </div>
            <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => { setPaymentForm(payment); setPaymentErrors({}); setPaymentOpen(true); }}>
              Update payment method
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {usage.map((item) => (
          <Card key={item.label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">{item.label}</p>
              <span className="text-faint">{item.icon}</span>
            </div>
            <p className="mt-1.5 text-[13px] font-semibold text-fg">{item.display}</p>
            <Progress value={(item.used / item.limit) * 100} className="mt-2" color={(item.used / item.limit) > 0.85 ? '#f59e0b' : undefined} />
            <button onClick={item.action} className="mt-2 text-[10px] font-medium text-brand hover:underline">Manage</button>
          </Card>
        ))}
      </div>

      <div id="plans" className="scroll-mt-20">
        <div className="mb-2.5 flex items-end justify-between">
          <div>
            <h2 className="text-[15px] font-semibold tracking-tight text-fg">Plans</h2>
            <p className="text-[11px] text-muted">Switch anytime. Changes are prorated on your next invoice.</p>
          </div>
          <span className="hidden text-[10.5px] text-faint sm:block">Monthly billing · USD</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const isCurrent = plan === currentPlan;
            return (
              <Card key={plan} className={cn('relative flex flex-col p-4 transition-shadow hover:shadow-pop', isCurrent && 'border-brand/40 shadow-glow')}>
                {isCurrent && <span className="absolute -top-2 right-3 rounded-full bg-brand px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white">Current</span>}
                <p className="text-[12px] font-semibold text-fg">{plan}</p>
                <p className="mt-1 text-xl font-semibold tracking-tight text-fg">
                  {currency(planPrices[plan])}
                  <span className="text-[10px] font-normal text-muted">/mo</span>
                </p>
                <ul className="mt-3 flex-1 space-y-1.5">
                  {planFeatures[plan].map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5 text-[11px] text-muted">
                      <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" /> {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  variant={isCurrent ? 'secondary' : planPrices[plan] > planPrices[currentPlan] ? 'primary' : 'outline'}
                  size="sm"
                  className="mt-4 w-full"
                  disabled={isCurrent}
                  onClick={() => setPlanTarget(plan)}
                >
                  {isCurrent ? 'Current plan' : planPrices[plan] > planPrices[currentPlan] ? 'Upgrade' : 'Downgrade'}
                  {!isCurrent && <ArrowUpRight className="h-3 w-3" />}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>

      <DataTable
        data={state.invoices}
        columns={columns}
        pageSize={6}
        selectable
        csvName="velora-invoices.csv"
        searchKeys={['number', 'description']}
        searchPlaceholder="Search invoices…"
        emptyTitle="No invoices yet"
        emptyDescription="Create your first invoice to start billing customers."
        emptyAction={<Button variant="primary" size="sm" onClick={() => setInvoiceOpen(true)}>New invoice</Button>}
        toolbar={
          <span className="hidden items-center gap-1 rounded-md bg-fg/[0.04] px-2 py-1 text-[10.5px] text-muted md:flex">
            <Wallet className="h-3 w-3" /> Outstanding{' '}
            <span className="font-semibold text-fg">
              {currency(state.invoices.filter((invoice) => invoice.status === 'open' || invoice.status === 'overdue').reduce((sum, invoice) => sum + invoice.amount, 0))}
            </span>
          </span>
        }
        bulkActions={(selected, clear) => (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              selected.forEach((invoice) => updateItem('invoices', invoice.id, { status: 'paid' }));
              toast({ title: `${selected.length} invoices marked as paid`, variant: 'success' });
              clear();
            }}
          >
            Mark as paid
          </Button>
        )}
      />

      <ConfirmDialog
        open={!!planTarget}
        onClose={() => setPlanTarget(null)}
        onConfirm={() => {
          if (!planTarget) return;
          update('workspace', { ...state.workspace, plan: planTarget });
          toast({ title: `Plan changed to ${planTarget}`, description: 'Your subscription has been updated.', variant: 'success' });
        }}
        title={planTarget === 'Free' ? 'Cancel subscription' : `Switch to ${planTarget} plan`}
        description={
          planTarget === 'Free'
            ? 'Your workspace will move to the Free plan at the end of the billing period. Paid features stay available until then.'
            : `You’ll be moved to the ${planTarget} plan at ${currency(planPrices[planTarget ?? 'Free'])} per month. Changes are prorated.`
        }
        confirmLabel={planTarget === 'Free' ? 'Cancel subscription' : 'Confirm change'}
        variant="primary"
      />

      <Modal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Payment method"
        description="Update the card used for your subscription."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPaymentOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                const errors: Record<string, string> = {};
                if (!paymentForm.name.trim()) errors.name = 'Cardholder name is required.';
                if (!/^\d{4}$/.test(paymentForm.last4)) errors.last4 = 'Enter the last 4 digits.';
                if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(paymentForm.expiry)) errors.expiry = 'Use MM/YY format.';
                setPaymentErrors(errors);
                if (Object.keys(errors).length) return;
                setPayment(paymentForm);
                setPaymentOpen(false);
                toast({ title: 'Payment method updated', variant: 'success' });
              }}
            >
              Save card
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Cardholder name" error={paymentErrors.name} className="sm:col-span-2">
            <Input value={paymentForm.name} invalid={!!paymentErrors.name} onChange={(event) => setPaymentForm({ ...paymentForm, name: event.target.value })} placeholder="Sarah Chen" />
          </Field>
          <Field label="Card brand">
            <Select value={paymentForm.brand} onChange={(event) => setPaymentForm({ ...paymentForm, brand: event.target.value })}>
              <option>Visa</option>
              <option>Mastercard</option>
              <option>American Express</option>
              <option>Discover</option>
            </Select>
          </Field>
          <Field label="Last 4 digits" error={paymentErrors.last4}>
            <Input inputMode="numeric" maxLength={4} value={paymentForm.last4} invalid={!!paymentErrors.last4} onChange={(event) => setPaymentForm({ ...paymentForm, last4: event.target.value.replace(/\D/g, '') })} placeholder="4242" />
          </Field>
          <Field label="Expiry" error={paymentErrors.expiry} hint="MM/YY">
            <Input placeholder="08/28" maxLength={5} value={paymentForm.expiry} invalid={!!paymentErrors.expiry} onChange={(event) => setPaymentForm({ ...paymentForm, expiry: event.target.value })} />
          </Field>
          <div className="flex items-end text-[10.5px] text-muted">Card details are stored locally in this demo.</div>
        </div>
      </Modal>

      <Modal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title="New invoice"
        description="Create a one-off invoice for a customer."
        footer={
          <>
            <Button variant="ghost" onClick={() => setInvoiceOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                const errors: Record<string, string> = {};
                if (!invoiceForm.customerId) errors.customerId = 'Select a customer.';
                if (!Number(invoiceForm.amount) || Number(invoiceForm.amount) <= 0) errors.amount = 'Enter an amount greater than zero.';
                if (!invoiceForm.description.trim()) errors.description = 'Add a description.';
                setInvoiceErrors(errors);
                if (Object.keys(errors).length) return;
                const sequence = 1052 + state.invoices.length;
                addItem('invoices', {
                  id: `i_${Date.now()}`,
                  number: `INV-2026-${sequence}`,
                  customerId: invoiceForm.customerId,
                  amount: Number(invoiceForm.amount),
                  status: invoiceForm.status as Invoice['status'],
                  issuedAt: new Date().toISOString().slice(0, 10),
                  dueAt: invoiceForm.dueAt,
                  description: invoiceForm.description,
                });
                setInvoiceOpen(false);
                toast({ title: 'Invoice created', description: `INV-2026-${sequence}`, variant: 'success' });
              }}
            >
              Create invoice
            </Button>
          </>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer" error={invoiceErrors.customerId} className="sm:col-span-2">
            <Select value={invoiceForm.customerId} onChange={(event) => setInvoiceForm({ ...invoiceForm, customerId: event.target.value })}>
              {state.customers.map((customer) => <option key={customer.id} value={customer.id}>{customer.name} · {customer.company}</option>)}
            </Select>
          </Field>
          <Field label="Amount (USD)" error={invoiceErrors.amount}>
            <Input type="number" min={0} value={invoiceForm.amount} invalid={!!invoiceErrors.amount} onChange={(event) => setInvoiceForm({ ...invoiceForm, amount: event.target.value })} placeholder="149" />
          </Field>
          <Field label="Status">
            <Select value={invoiceForm.status} onChange={(event) => setInvoiceForm({ ...invoiceForm, status: event.target.value })}>
              <option value="draft">Draft</option>
              <option value="open">Open</option>
              <option value="paid">Paid</option>
            </Select>
          </Field>
          <Field label="Description" error={invoiceErrors.description} className="sm:col-span-2">
            <Input value={invoiceForm.description} invalid={!!invoiceErrors.description} onChange={(event) => setInvoiceForm({ ...invoiceForm, description: event.target.value })} placeholder="Business plan � monthly" />
          </Field>
          <Field label="Due date" className="sm:col-span-2">
            <Input type="date" value={invoiceForm.dueAt} onChange={(event) => setInvoiceForm({ ...invoiceForm, dueAt: event.target.value })} />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
