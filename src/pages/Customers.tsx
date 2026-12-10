import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Pencil, Plus, Trash2, Upload, UserRound, Eye } from 'lucide-react';
import type { Customer, Plan } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, formatDate, parseCsv, currency } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Field,
  Select,
  StatusBadge,
  Textarea,
} from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator, Modal } from '@/components/ui/overlays';
import { PageHeader } from '@/components/ui/PageHeader';
import { CustomerModal } from '@/components/modals/EntityModals';
import { DataTable, type Column } from '@/components/ui/DataTable';

const avatarPalette = ['#6d5ef2', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#f97316', '#06b6d4', '#8b5cf6'];
const importTemplate = 'name,email,company,plan,status,mrr\nJane Cooper,jane@acme.com,Acme Inc,Pro,active,99\nWade Warren,wade@globex.com,Globex,Business,trialing,149';

const planVariant: Record<string, 'neutral' | 'brand' | 'info' | 'success'> = {
  Free: 'neutral',
  Pro: 'info',
  Business: 'brand',
  Enterprise: 'success',
};

export default function Customers() {
  const { state, addItem, removeItem } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [plan, setPlan] = useState('all');
  const [status, setStatus] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState('');

  const parsedRows = useMemo(() => parseCsv(importText), [importText]);
  const validRows = useMemo(() => parsedRows.filter((row) => row.name?.trim() && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(row.email ?? '')), [parsedRows]);

  const filtered = useMemo(() => {
    return state.customers.filter(
      (customer) =>
        (plan === 'all' || customer.plan === plan) &&
        (status === 'all' || customer.status === status),
    );
  }, [state.customers, plan, status]);

  const totalMrr = filtered.reduce((sum, customer) => sum + customer.mrr, 0);

  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Customer',
      sortable: true,
      sortValue: (row) => row.name,
      csvValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.name} color={row.avatarColor} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-fg">{row.name}</p>
            <p className="truncate text-[10.5px] text-faint">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'company', header: 'Company', sortable: true, sortValue: (row) => row.company, render: (row) => <span className="text-[11.5px] text-muted">{row.company}</span> },
    { key: 'plan', header: 'Plan', sortable: true, sortValue: (row) => row.plan, render: (row) => <Badge variant={planVariant[row.plan]}>{row.plan}</Badge> },
    { key: 'status', header: 'Status', sortable: true, sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'mrr',
      header: 'MRR',
      sortable: true,
      sortValue: (row) => row.mrr,
      render: (row) => <span className="tabular-nums text-[11.5px] font-medium text-fg">{currency(row.mrr)}</span>,
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      sortable: true,
      sortValue: (row) => row.joinedAt,
      render: (row) => <span className="whitespace-nowrap text-[11px] text-muted">{formatDate(row.joinedAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span>,
    },
    {
      key: 'actions',
      header: '',
      alwaysVisible: true,
      className: 'w-10 text-right',
      render: (row) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Dropdown
            width="w-40"
            trigger={
              <button aria-label={`Actions for ${row.name}`} className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          >
            <MenuItem icon={<Eye className="h-3.5 w-3.5" />} onClick={() => navigate(`/customers/${row.id}`)}>View profile</MenuItem>
            <MenuItem icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => { setEditing(row); setModalOpen(true); }}>Edit</MenuItem>
            <MenuSeparator />
            <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(row)}>Delete</MenuItem>
          </Dropdown>
        </div>
      ),
    },
  ];

  const runImport = () => {
    validRows.forEach((row, index) => {
      const planValue = (['Free', 'Pro', 'Business', 'Enterprise'].includes(row.plan) ? row.plan : 'Pro') as Plan;
      const statusValue = (['active', 'trialing', 'past_due', 'churned'].includes(row.status) ? row.status : 'active') as Customer['status'];
      addItem('customers', {
        id: `c_import_${Date.now()}_${index}`,
        name: row.name.trim(),
        email: row.email.trim(),
        company: row.company?.trim() || 'Imported',
        plan: planValue,
        status: statusValue,
        mrr: Number(row.mrr) || 0,
        joinedAt: new Date().toISOString().slice(0, 10),
        country: row.country?.trim() || 'Unknown',
        phone: '',
        website: '',
        notes: 'Imported from CSV.',
        avatarColor: avatarPalette[index % avatarPalette.length],
      });
    });
    toast({ title: `${validRows.length} customers imported`, description: `${parsedRows.length - validRows.length} rows skipped due to missing name or invalid email.`, variant: 'success' });
    setImportOpen(false);
    setImportText('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customers"
        description={`${state.customers.length} accounts · ${currency(state.customers.reduce((sum, customer) => sum + customer.mrr, 0))} monthly recurring revenue.`}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Upload className="h-3.5 w-3.5" />} onClick={() => setImportOpen(true)}>
              Import
            </Button>
            <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setEditing(null); setModalOpen(true); }}>
              Add customer
            </Button>
          </>
        }
      />

      <DataTable
        data={filtered}
        columns={columns}
        pageSize={8}
        selectable
        csvName="velora-customers.csv"
        onRowClick={(row) => navigate(`/customers/${row.id}`)}
        searchKeys={['name', 'email', 'company']}
        searchPlaceholder="Search customers…"
        emptyTitle="No customers found"
        emptyDescription="Try a different filter or add your first customer."
        emptyAction={<Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>Add customer</Button>}
        toolbar={
          <>
            <Select aria-label="Filter by plan" wrapperClassName="w-[130px]" value={plan} onChange={(event) => setPlan(event.target.value)}>
              <option value="all">All plans</option>
              {['Free', 'Pro', 'Business', 'Enterprise'].map((option) => <option key={option}>{option}</option>)}
            </Select>
            <Select aria-label="Filter by status" wrapperClassName="w-[135px]" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="trialing">Trialing</option>
              <option value="past_due">Past due</option>
              <option value="churned">Churned</option>
            </Select>
            <span className="hidden rounded-md bg-fg/[0.04] px-2 py-1 text-[10.5px] text-muted md:block">
              MRR <span className="font-semibold text-fg">{currency(totalMrr)}</span>
            </span>
            {(plan !== 'all' || status !== 'all') && (
              <Button variant="ghost" size="sm" onClick={() => { setPlan('all'); setStatus('all'); }}>Clear</Button>
            )}
          </>
        }
        bulkActions={(selected, clear) => (
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              selected.forEach((customer) => removeItem('customers', customer.id));
              toast({ title: `${selected.length} customers deleted`, variant: 'success' });
              clear();
            }}
          >
            Delete selected
          </Button>
        )}
      />

      <CustomerModal open={modalOpen} onClose={() => setModalOpen(false)} customer={editing} />

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('customers', deleteTarget.id);
          toast({ title: 'Customer deleted', description: deleteTarget.name, variant: 'success' });
        }}
        title="Delete customer"
        description={`“${deleteTarget?.name}” and their profile will be removed. Historical invoices remain in billing.`}
        confirmLabel="Delete customer"
      />

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import customers"
        description="Upload a CSV file or paste rows below. Required columns: name, email."
        footer={
          <>
            <Button variant="ghost" onClick={() => setImportOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={runImport} disabled={!validRows.length}>
              Import {validRows.length ? `${validRows.length} customers` : ''}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 text-xs font-medium text-fg shadow-sm transition-colors hover:bg-fg/[0.03]">
              <Upload className="h-3.5 w-3.5" />
              Choose CSV file
              <input
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => setImportText(String(reader.result ?? ''));
                  reader.readAsText(file);
                }}
              />
            </label>
            <Button variant="ghost" size="sm" onClick={() => setImportText(importTemplate)}>Use sample template</Button>
          </div>
          <Field label="CSV data" hint="First row must contain column headers.">
            <Textarea
              rows={7}
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
              placeholder={importTemplate}
              className="font-mono text-[11px]"
            />
          </Field>
          {parsedRows.length > 0 && (
            <div className="rounded-lg border border-line">
              <div className="flex items-center justify-between border-b border-line bg-bg/50 px-3 py-2 text-[11px]">
                <span className="font-medium text-fg">{parsedRows.length} rows detected</span>
                <span className={cn('font-medium', validRows.length === parsedRows.length ? 'text-positive' : 'text-warning')}>
                  {validRows.length} ready to import
                </span>
              </div>
              <div className="max-h-36 overflow-y-auto scrollbar-thin">
                {parsedRows.slice(0, 5).map((row, index) => {
                  const valid = validRows.includes(row);
                  return (
                    <div key={index} className="flex items-center gap-2 border-b border-line px-3 py-1.5 text-[11px] last:border-0">
                      <UserRound className={cn('h-3 w-3', valid ? 'text-positive' : 'text-negative')} />
                      <span className="min-w-0 flex-1 truncate text-fg">{row.name || 'Unnamed'}</span>
                      <span className="truncate text-muted">{row.email || 'Missing email'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
