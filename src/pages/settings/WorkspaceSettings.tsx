import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Crown, Download, HardDrive, ShieldAlert, Users } from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, downloadFile } from '@/lib/utils';
import { Badge, Button, Card, CardHeader, Field, Input, Select } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/overlays';
import { SectionHeader } from './settings-ui';

const logoColors = ['#6d5ef2', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#f97316', '#64748b'];

export function WorkspaceSettings() {
  const { state, update, updateItem, resetData } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...state.workspace });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [transferTarget, setTransferTarget] = useState('');
  const [transferOpen, setTransferOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const owner = state.members.find((member) => member.role === 'Owner');
  const transferCandidates = state.members.filter((member) => member.id !== owner?.id && member.status === 'active');
  const dirty = JSON.stringify(form) !== JSON.stringify(state.workspace);

  const save = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Workspace name is required.';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) nextErrors.slug = 'Use lowercase letters, numbers and hyphens.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    update('workspace', form);
    toast({ title: 'Workspace updated', description: 'Your organization settings were saved.', variant: 'success' });
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        index="02"
        title="Workspace"
        description="Organization identity, ownership and workspace data."
        action={<Badge variant="brand">{state.workspace.plan} plan</Badge>}
      />
      <Card>
        <CardHeader title="Workspace details" description="Shown in the sidebar, invites and billing documents." action={dirty ? <Badge variant="warning" dot>Unsaved</Badge> : <Badge variant="success" dot>Saved</Badge>} />
        <div className="space-y-4 p-4">
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-bg/50 p-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white shadow-sm" style={{ backgroundColor: form.logoColor }}>
              {form.name.charAt(0).toUpperCase() || 'V'}
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-fg">Workspace logo</p>
              <p className="text-[10.5px] text-muted">velora.app/{form.slug || 'workspace'}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {logoColors.map((color) => (
                  <button
                    key={color}
                    aria-label={`Logo color ${color}`}
                    onClick={() => setForm({ ...form, logoColor: color })}
                    className={cn('h-4 w-4 rounded-full transition-transform hover:scale-110', form.logoColor === color && 'ring-2 ring-fg ring-offset-1 ring-offset-surface')}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Workspace name" error={errors.name}>
              <Input value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Velora" />
            </Field>
            <Field label="Workspace URL" error={errors.slug} hint="Lowercase letters, numbers and hyphens.">
              <div className="flex items-center rounded-lg border border-line bg-surface shadow-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                <span className="pl-3 text-[11px] text-faint">velora.app/</span>
                <input
                  value={form.slug}
                  onChange={(event) => setForm({ ...form, slug: event.target.value.toLowerCase() })}
                  className="h-9 flex-1 rounded-r-lg bg-transparent px-1 pr-3 text-[13px] text-fg outline-none"
                  aria-label="Workspace slug"
                />
              </div>
            </Field>
            <Field label="Default role for new members" hint="Applied when invites are accepted.">
              <Select value={form.defaultRole} onChange={(event) => setForm({ ...form, defaultRole: event.target.value as typeof form.defaultRole })}>
                <option>Admin</option>
                <option>Member</option>
                <option>Viewer</option>
              </Select>
            </Field>
            <Field label="Plan">
              <div className="flex h-9 items-center justify-between rounded-lg border border-line bg-bg/50 px-3">
                <span className="text-[12px] font-medium text-fg">{form.plan}</span>
                <Button variant="ghost" size="sm" onClick={() => navigate('/billing')}>Manage</Button>
              </div>
            </Field>
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-line bg-bg/40 px-4 py-3">
          <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => setForm({ ...state.workspace })}>Discard</Button>
          <Button variant="primary" size="sm" disabled={!dirty} onClick={save}>Save changes</Button>
        </div>
      </Card>

      <Card>
        <CardHeader title="Workspace summary" description="A quick snapshot of your organization" />
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          {[
            { label: 'Members', value: String(state.members.length), icon: <Users className="h-3.5 w-3.5" />, link: '/team' },
            { label: 'Projects', value: String(state.projects.length), icon: <Building2 className="h-3.5 w-3.5" />, link: '/projects' },
            { label: 'Plan', value: state.workspace.plan, icon: <HardDrive className="h-3.5 w-3.5" />, link: '/billing' },
          ].map((item) => (
            <button key={item.label} onClick={() => navigate(item.link)} className="rounded-lg border border-line bg-bg/50 px-3 py-2.5 text-left transition-colors hover:border-brand/30">
              <p className="flex items-center gap-1 text-[9.5px] uppercase tracking-wide text-faint">{item.icon}{item.label}</p>
              <p className="mt-0.5 text-[15px] font-semibold text-fg">{item.value}</p>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Ownership" description="The owner has full control of billing and deletion" />
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-warning/10 text-warning"><Crown className="h-4 w-4" /></span>
            <div>
              <p className="text-[12px] font-medium text-fg">{owner?.name ?? 'No owner'}</p>
              <p className="text-[10.5px] text-muted">Current workspace owner</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <Select aria-label="New owner" wrapperClassName="w-[180px]" value={transferTarget} onChange={(event) => setTransferTarget(event.target.value)}>
              <option value="">Select new owner…</option>
              {transferCandidates.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
            </Select>
            <Button variant="secondary" size="sm" disabled={!transferTarget} onClick={() => setTransferOpen(true)}>Transfer</Button>
          </div>
        </div>
      </Card>

      <Card className="border-negative/25">
        <CardHeader title="Danger zone" description="Export or reset the workspace" />
        <div className="divide-y divide-line">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="text-[12px] font-medium text-fg">Export workspace data</p>
              <p className="mt-0.5 text-[11px] text-muted">Download a JSON snapshot of projects, customers, invoices and settings.</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download className="h-3 w-3" />}
              onClick={() => {
                downloadFile(`velora-workspace-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), 'application/json');
                toast({ title: 'Workspace exported', variant: 'success' });
              }}
            >
              Export JSON
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div>
              <p className="flex items-center gap-1.5 text-[12px] font-medium text-fg"><ShieldAlert className="h-3.5 w-3.5 text-negative" /> Reset demo data</p>
              <p className="mt-0.5 text-[11px] text-muted">Restore the original sample workspace. All local changes will be lost.</p>
            </div>
            <Button variant="danger" size="sm" onClick={() => setResetOpen(true)}>Reset workspace</Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        onConfirm={() => {
          const target = state.members.find((member) => member.id === transferTarget);
          if (!target) return;
          state.members.forEach((member) => {
            if (member.role === 'Owner') updateItem('members', member.id, { role: 'Admin' });
          });
          updateItem('members', target.id, { role: 'Owner' });
          toast({ title: 'Ownership transferred', description: `${target.name} is now the workspace owner.`, variant: 'success' });
          setTransferTarget('');
        }}
        title="Transfer ownership"
        description={`${state.members.find((member) => member.id === transferTarget)?.name ?? 'This member'} will become the Owner. You’ll be moved to Admin.`}
        confirmLabel="Transfer ownership"
        variant="primary"
      />

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetData();
          toast({ title: 'Workspace reset', description: 'Original demo data restored.', variant: 'success' });
        }}
        title="Reset workspace data"
        description="Every change you’ve made locally will be replaced with the original sample data."
        confirmLabel="Reset workspace"
      />
    </div>
  );
}
