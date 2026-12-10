import { useMemo, useState } from 'react';
import { Check, Plug, Plus, Search, Settings2, Sparkles } from 'lucide-react';
import type { Integration } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, timeAgo } from '@/lib/utils';
import { Badge, Button, Card, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { Drawer, Modal } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { Glyph } from '@/components/ui/Glyph';

const categories = ['All', 'Communication', 'Developer', 'Design', 'Payments', 'Productivity', 'CRM', 'Support', 'Analytics'];

const permissionsFor = (integration: Integration): string[] => {
  const base = ['Read workspace metadata', 'Display the integration in your settings'];
  const extra: Record<string, string[]> = {
    Communication: ['Post notifications to selected channels', 'Read channel names you connect'],
    Developer: ['Read repositories and issue metadata', 'Create webhook events on your behalf'],
    Design: ['Embed read-only design previews', 'Access file names in linked projects'],
    Payments: ['Read subscription and invoice status', 'Sync payment events to Velora'],
    Productivity: ['Create and update documents you choose', 'Read file names for backups'],
    CRM: ['Sync customer records', 'Read deal stages and owners'],
    Support: ['Read conversation metadata', 'Create tickets from messages'],
    Analytics: ['Send product events', 'Read event schema definitions'],
  };
  return [...base, ...(extra[integration.category] ?? [])];
};

export default function Integrations() {
  const { state, updateItem } = useApp();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestForm, setRequestForm] = useState({ name: '', category: 'Communication', notes: '' });
  const [requestError, setRequestError] = useState('');

  const connected = state.integrations.filter((integration) => integration.connected).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.integrations
      .filter((integration) => category === 'All' || integration.category === category)
      .filter((integration) => !q || integration.name.toLowerCase().includes(q) || integration.description.toLowerCase().includes(q) || integration.category.toLowerCase().includes(q))
      .sort((a, b) => Number(b.connected) - Number(a.connected) || a.name.localeCompare(b.name));
  }, [state.integrations, query, category]);

  const selected = state.integrations.find((integration) => integration.id === selectedId) ?? null;

  const setConnected = (integration: Integration, value: boolean) => {
    updateItem('integrations', integration.id, { connected: value });
    toast({
      title: value ? `${integration.name} connected` : `${integration.name} disconnected`,
      description: value ? 'You can manage permissions anytime from this page.' : 'The integration no longer has access to your workspace.',
      variant: value ? 'success' : 'info',
    });
  };

  const countInCategory = (entry: string) =>
    entry === 'All' ? state.integrations.length : state.integrations.filter((integration) => integration.category === entry).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Integrations"
        description={`Connect Velora with the tools your team already uses. ${connected} of ${state.integrations.length} integrations connected.`}
        actions={
          <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => { setRequestForm({ name: '', category: 'Communication', notes: '' }); setRequestError(''); setRequestOpen(true); }}>
            Request integration
          </Button>
        }
      />

      <Card className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />
        <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand"><Plug className="h-4 w-4" /></span>
              <h2 className="text-[15px] font-semibold tracking-tight text-fg">Your connected stack</h2>
            </div>
            <p className="mt-1.5 max-w-xl text-[11.5px] leading-relaxed text-muted">
              Bring notifications, billing, design and support data into one workspace. Connections are stored per workspace and can be revoked at any time.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-line bg-surface/80 px-3 py-2 text-center">
              <p className="text-lg font-semibold text-fg">{connected}</p>
              <p className="text-[9px] uppercase tracking-wide text-faint">Connected</p>
            </div>
            <div className="rounded-lg border border-line bg-surface/80 px-3 py-2 text-center">
              <p className="text-lg font-semibold text-fg">{state.integrations.length - connected}</p>
              <p className="text-[9px] uppercase tracking-wide text-faint">Available</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-[260px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search integrations…"
            aria-label="Search integrations"
            className="h-9 w-full rounded-lg border border-line bg-surface pl-8 pr-3 text-[12px] text-fg shadow-sm outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </div>
        <div className="flex flex-1 gap-1 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((entry) => (
            <button
              key={entry}
              onClick={() => setCategory(entry)}
              className={cn(
                'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors',
                category === entry ? 'border-brand/30 bg-brand/10 text-brand' : 'border-line bg-surface text-muted hover:text-fg',
              )}
            >
              {entry}
              <span className="ml-1 text-[9px] opacity-60">{countInCategory(entry)}</span>
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Plug className="h-5 w-5" />}
            title="No integrations found"
            description="Try a different search or request a new integration."
            action={<Button variant="primary" size="sm" onClick={() => setRequestOpen(true)}>Request integration</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((integration) => (
            <Card key={integration.id} className="group flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-pop">
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line" style={{ backgroundColor: `${integration.color}14`, color: integration.color }}>
                  <Glyph name={integration.icon} className="h-5 w-5" />
                </span>
                {integration.connected ? (
                  <Badge variant="success" dot>Connected</Badge>
                ) : (
                  <Badge variant="neutral">Available</Badge>
                )}
              </div>
              <h3 className="mt-3 text-[13px] font-semibold text-fg">{integration.name}</h3>
              <p className="mt-1 line-clamp-2 min-h-[30px] text-[11px] leading-relaxed text-muted">{integration.description}</p>
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line pt-3">
                <span className="text-[10px] text-faint">{integration.category}</span>
                <Button
                  variant={integration.connected ? 'secondary' : 'primary'}
                  size="sm"
                  leftIcon={integration.connected ? <Settings2 className="h-3 w-3" /> : <Plug className="h-3 w-3" />}
                  onClick={() => setSelectedId(integration.id)}
                >
                  {integration.connected ? 'Manage' : 'Connect'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Drawer
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected?.name}
        description={selected ? `${selected.category} integration` : undefined}
        footer={
          selected ? (
            <>
              <Button variant="ghost" onClick={() => setSelectedId(null)}>Close</Button>
              {selected.connected ? (
                <Button variant="danger" onClick={() => setConnected(selected, false)}>Disconnect</Button>
              ) : (
                <Button variant="primary" leftIcon={<Plug className="h-3.5 w-3.5" />} onClick={() => setConnected(selected, true)}>Connect integration</Button>
              )}
            </>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-line" style={{ backgroundColor: `${selected.color}14`, color: selected.color }}>
                <Glyph name={selected.icon} className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-fg">{selected.name}</p>
                <p className="text-[11px] text-muted">{selected.category}</p>
              </div>
              <div className="ml-auto">
                {selected.connected ? <Badge variant="success" dot>Connected</Badge> : <Badge variant="neutral">Not connected</Badge>}
              </div>
            </div>

            <p className="text-[12px] leading-relaxed text-muted">{selected.description}</p>

            <div>
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">How it works</p>
              <ul className="space-y-1.5">
                {[
                  `Authorize ${selected.name} with your workspace account.`,
                  'Choose which projects or channels share data.',
                  'Changes sync automatically and can be revoked anytime.',
                ].map((step) => (
                  <li key={step} className="flex items-start gap-2 text-[11.5px] text-muted">
                    <Check className="mt-0.5 h-3 w-3 shrink-0 text-positive" /> {step}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-line bg-bg/50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-faint">Permissions requested</p>
              <ul className="mt-2 space-y-1.5">
                {permissionsFor(selected).map((permission) => (
                  <li key={permission} className="flex items-center gap-2 text-[11px] text-muted">
                    <span className="h-1 w-1 rounded-full bg-faint" /> {permission}
                  </li>
                ))}
              </ul>
            </div>

            {selected.connected && (
              <div className="flex items-center justify-between rounded-lg border border-positive/20 bg-positive/5 px-3 py-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-positive"><span className="h-1.5 w-1.5 rounded-full bg-positive" /> Active connection</span>
                <span className="text-muted">Synced {timeAgo(new Date(Date.now() - 1000 * 60 * 18).toISOString())}</span>
              </div>
            )}

            <div className="flex items-start gap-2 rounded-lg border border-line p-3 text-[10.5px] leading-relaxed text-muted">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              Connections are scoped to this workspace. Admins can review and revoke access from this page at any time.
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Request an integration"
        description="Tell us what you’d like to connect and we’ll consider it for the marketplace."
        footer={
          <>
            <Button variant="ghost" onClick={() => setRequestOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!requestForm.name.trim()) {
                  setRequestError('Integration name is required.');
                  return;
                }
                setRequestOpen(false);
                toast({ title: 'Integration requested', description: `Thanks! We noted your request for ${requestForm.name}.`, variant: 'success' });
              }}
            >
              Submit request
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Integration name" error={requestError}>
            <Input value={requestForm.name} invalid={!!requestError} onChange={(event) => { setRequestForm({ ...requestForm, name: event.target.value }); setRequestError(''); }} placeholder="e.g. Salesforce" />
          </Field>
          <Field label="Category">
            <Select value={requestForm.category} onChange={(event) => setRequestForm({ ...requestForm, category: event.target.value })}>
              {categories.filter((entry) => entry !== 'All').map((entry) => <option key={entry}>{entry}</option>)}
            </Select>
          </Field>
          <Field label="What would you use it for?" hint="Optional, but it helps us prioritize.">
            <Textarea rows={3} value={requestForm.notes} onChange={(event) => setRequestForm({ ...requestForm, notes: event.target.value })} placeholder="Describe your workflow…" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}
