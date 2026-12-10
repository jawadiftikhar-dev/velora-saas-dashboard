import { useMemo, useState } from 'react';
import { Archive, Copy, MoreHorizontal, Package, Pencil, Plus, Trash2, TrendingUp, Users, Wallet } from 'lucide-react';
import type { Product } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, number, uid } from '@/lib/utils';
import { Badge, Button, Card, SearchInput, Select, StatusBadge } from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Glyph } from '@/components/ui/Glyph';
import { ProductModal } from '@/components/modals/EntityModals';

const billingLabel: Record<string, string> = { monthly: '/mo', yearly: '/yr', 'one-time': ' one-time' };

export default function Products() {
  const { state, addItem, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const categories = useMemo(() => Array.from(new Set(state.products.map((product) => product.category))), [state.products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter(
      (product) =>
        (status === 'all' || product.status === status) &&
        (category === 'all' || product.category === category) &&
        (!q || product.name.toLowerCase().includes(q) || product.description.toLowerCase().includes(q)),
    );
  }, [state.products, query, status, category]);

  const subscribers = state.products.reduce((sum, product) => sum + product.subscribers, 0);
  const revenue = state.products.reduce((sum, product) => sum + product.revenue, 0);
  const activeCount = state.products.filter((product) => product.status === 'active').length;

  const summary = [
    { label: 'Active products', value: String(activeCount), icon: <Package className="h-3.5 w-3.5" />, hint: `${state.products.length} total` },
    { label: 'Subscribers', value: number(subscribers), icon: <Users className="h-3.5 w-3.5" />, hint: 'Across all products' },
    { label: 'Monthly revenue', value: currency(revenue, true), icon: <Wallet className="h-3.5 w-3.5" />, hint: 'Recurring + one-time' },
    { label: 'Avg. revenue', value: currency(revenue / Math.max(state.products.length, 1), true), icon: <TrendingUp className="h-3.5 w-3.5" />, hint: 'Per product' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Products & services"
        description="Manage everything you sell and the subscriptions attached to it."
        actions={
          <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setEditing(null); setModalOpen(true); }}>
            New product
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((item) => (
          <Card key={item.label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">{item.label}</p>
              <span className="text-faint">{item.icon}</span>
            </div>
            <p className="mt-1.5 text-xl font-semibold tracking-tight text-fg">{item.value}</p>
            <p className="mt-0.5 text-[10.5px] text-faint">{item.hint}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search products…" className="w-full sm:w-56" />
        <Select aria-label="Filter by category" wrapperClassName="w-[150px]" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((entry) => <option key={entry}>{entry}</option>)}
        </Select>
        <div className="ml-auto flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5">
          {['all', 'active', 'draft', 'archived'].map((key) => (
            <button
              key={key}
              onClick={() => setStatus(key)}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11.5px] font-medium capitalize transition-all',
                status === key ? 'bg-brand/10 text-brand' : 'text-muted hover:text-fg',
              )}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Package className="h-5 w-5" />}
            title="No products match"
            description="Try a different search or create a new product."
            action={<Button variant="primary" size="sm" onClick={() => { setQuery(''); setStatus('all'); setCategory('all'); setEditing(null); setModalOpen(true); }}>New product</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((product) => (
            <Card key={product.id} className="group flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-pop">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${product.color}1a`, color: product.color }}>
                    <Glyph name={product.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-[13px] font-semibold text-fg">{product.name}</h2>
                    <p className="text-[10px] text-faint">{product.category}</p>
                  </div>
                </div>
                <Dropdown
                  width="w-40"
                  trigger={
                    <button aria-label={`Actions for ${product.name}`} className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  }
                >
                  <MenuItem icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => { setEditing(product); setModalOpen(true); }}>Edit</MenuItem>
                  <MenuItem
                    icon={<Copy className="h-3.5 w-3.5" />}
                    onClick={() => {
                      addItem('products', { ...product, id: uid('prod'), name: `${product.name} copy`, subscribers: 0, revenue: 0, status: 'draft' });
                      toast({ title: 'Product duplicated', variant: 'success' });
                    }}
                  >
                    Duplicate
                  </MenuItem>
                  <MenuItem
                    icon={<Archive className="h-3.5 w-3.5" />}
                    onClick={() => {
                      updateItem('products', product.id, { status: product.status === 'archived' ? 'active' : 'archived' });
                      toast({ title: product.status === 'archived' ? 'Product restored' : 'Product archived', variant: 'success' });
                    }}
                  >
                    {product.status === 'archived' ? 'Restore' : 'Archive'}
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(product)}>Delete</MenuItem>
                </Dropdown>
              </div>
              <p className="mt-3 line-clamp-2 min-h-[32px] text-[11.5px] leading-relaxed text-muted">{product.description}</p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <StatusBadge status={product.status} />
                <Badge variant="outline">{product.billing.replace('-', ' ')}</Badge>
              </div>
              <div className="mt-3 flex items-end justify-between border-t border-line pt-3">
                <div>
                  <p className="text-[15px] font-semibold tracking-tight text-fg">
                    {currency(product.price)}
                    <span className="text-[10px] font-normal text-muted">{billingLabel[product.billing]}</span>
                  </p>
                  <p className="text-[10px] text-faint">{number(product.subscribers)} subscribers</p>
                </div>
                <div className="text-right">
                  <p className="text-[11.5px] font-semibold text-fg">{currency(product.revenue, true)}</p>
                  <p className="text-[10px] text-faint">monthly revenue</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ProductModal open={modalOpen} onClose={() => setModalOpen(false)} product={editing} />
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('products', deleteTarget.id);
          toast({ title: 'Product deleted', description: deleteTarget.name, variant: 'success' });
        }}
        title="Delete product"
        description={`“${deleteTarget?.name}” will be removed. Existing subscriptions are not affected in this demo.`}
        confirmLabel="Delete product"
      />
    </div>
  );
}
