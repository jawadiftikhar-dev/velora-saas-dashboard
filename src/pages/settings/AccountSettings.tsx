import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Globe, KeyRound, LayoutDashboard, Moon, Palette, Sun, UserRound } from 'lucide-react';
import { seedState } from '@/data/seed';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, initials } from '@/lib/utils';
import { Badge, Button, Input, Kbd, Select, Switch, Textarea } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/overlays';
import { LedgerRow, Panel, SectionHeader } from './settings-ui';

const timezones = ['America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Kolkata', 'Australia/Sydney', 'UTC'];
const languages = ['English (US)', 'English (UK)', 'Spanish', 'French', 'German', 'Portuguese', 'Japanese', 'Hindi'];
const avatarColors = ['#5b4bd8', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#f97316', '#8b5cf6', '#06b6d4'];

export function AccountSettings() {
  const { state, update, resetData } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...state.profile });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteOpen, setDeleteOpen] = useState(false);

  const dirty = JSON.stringify(form) !== JSON.stringify(state.profile);
  const me = state.members.find((member) => member.email === state.profile.email);

  const save = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Your name is required.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    update('profile', form);
    toast({ title: 'Profile updated', description: 'Your changes are visible across the workspace.', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        index="01"
        title="Account"
        description="Your identity, contact details and regional defaults."
        action={dirty ? <Badge variant="warning" dot>Unsaved changes</Badge> : <Badge variant="success" dot>Saved</Badge>}
      />

      <Panel>
        <div className="flex flex-wrap items-center gap-4 border-b border-line p-4">
          <span
            className="relative flex h-14 w-14 items-center justify-center rounded-2xl text-base font-semibold ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]"
            style={{ backgroundColor: `${form.avatarColor}22` }}
          >
            {initials(form.name) || 'U'}
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-surface" style={{ backgroundColor: form.avatarColor }} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-fg">{form.name || 'Your name'}</p>
            <p className="truncate text-[11px] text-muted">
              {form.role || 'Team member'} · {form.timezone.split('/').pop()?.replace('_', ' ')}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[8.5px] uppercase tracking-wider text-faint">Monogram</span>
              {avatarColors.map((color) => (
                <button
                  key={color}
                  aria-label={`Monogram color ${color}`}
                  aria-pressed={form.avatarColor === color}
                  onClick={() => setForm({ ...form, avatarColor: color })}
                  className={cn('h-4 w-4 rounded-full transition-transform hover:scale-110', form.avatarColor === color && 'ring-2 ring-fg ring-offset-2 ring-offset-surface')}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <Badge variant="outline" className="hidden sm:inline-flex">Personal account</Badge>
        </div>

        <div className="px-4">
          <LedgerRow title="Full name" description="Shown on your profile, mentions and email notifications.">
            <div className="w-full space-y-1 sm:w-[260px]">
              <Input aria-label="Full name" value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Sarah Chen" />
              {errors.name && <p className="text-[10px] font-medium text-negative">{errors.name}</p>}
            </div>
          </LedgerRow>
          <LedgerRow title="Email address" description="Used for sign-in and all account notifications.">
            <div className="w-full space-y-1 sm:w-[260px]">
              <Input aria-label="Email address" type="email" value={form.email} invalid={!!errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" />
              {errors.email && <p className="text-[10px] font-medium text-negative">{errors.email}</p>}
            </div>
          </LedgerRow>
          <LedgerRow title="Job title">
            <Input aria-label="Job title" className="w-full sm:w-[260px]" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="Head of Product" />
          </LedgerRow>
          <LedgerRow title="Phone">
            <Input aria-label="Phone" className="w-full sm:w-[260px]" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+1 (415) 555-0134" />
          </LedgerRow>
          <LedgerRow title="Location">
            <Input aria-label="Location" className="w-full sm:w-[260px]" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="San Francisco, CA" />
          </LedgerRow>
          <LedgerRow title="Bio" description={`${form.bio.length}/240 characters · shown on your profile.`}>
            <Textarea aria-label="Bio" rows={3} maxLength={240} className="w-full sm:w-[260px]" value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="A short intro for your profile�" />
          </LedgerRow>
          <LedgerRow title="Timezone">
            <Select aria-label="Timezone" wrapperClassName="w-full sm:w-[260px]" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })}>
              {timezones.map((zone) => <option key={zone}>{zone}</option>)}
            </Select>
          </LedgerRow>
          <LedgerRow title="Language" last>
            <Select aria-label="Language" wrapperClassName="w-full sm:w-[260px]" value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })}>
              {languages.map((language) => <option key={language}>{language}</option>)}
            </Select>
          </LedgerRow>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-bg/40 px-4 py-2.5">
          <span className="text-[10px] text-faint">Changes apply across the workspace.</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => { setForm({ ...state.profile }); setErrors({}); }}>Discard</Button>
            <Button variant="primary" size="sm" disabled={!dirty} onClick={save}>Save changes</Button>
          </div>
        </div>
      </Panel>

      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { label: 'Workspace', value: state.workspace.name, icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
          { label: 'Plan', value: state.workspace.plan, icon: <KeyRound className="h-3.5 w-3.5" /> },
          { label: 'Role', value: me?.role ?? 'Member', icon: <UserRound className="h-3.5 w-3.5" /> },
        ].map((fact) => (
          <div key={fact.label} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
            <span className="text-faint">{fact.icon}</span>
            <div className="min-w-0">
              <p className="font-mono text-[8.5px] uppercase tracking-wider text-faint">{fact.label}</p>
              <p className="truncate text-[11.5px] font-medium text-fg">{fact.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-negative/30 bg-negative/[0.02] px-4 py-3">
        <div>
          <p className="text-[12px] font-medium text-fg">Delete account</p>
          <p className="mt-0.5 max-w-md text-[10.5px] text-muted">Clears your profile and locally stored workspace data, then returns you to sign-in.</p>
        </div>
        <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>Delete account</Button>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          resetData();
          navigate('/login');
          toast({ title: 'Account deleted', description: 'Local workspace data was cleared.', variant: 'info' });
        }}
        title="Delete your account?"
        description="This clears your profile and all locally persisted workspace data. You’ll be returned to the sign-in screen."
        confirmLabel="Delete account"
      />
    </div>
  );
}

const widgetLabels: Record<string, string> = {
  kpis: 'Key metrics',
  revenue: 'Revenue overview',
  traffic: 'Traffic sources',
  activity: 'Activity feed',
  projects: 'Top projects',
  tasks: 'Tasks due soon',
  performance: 'Performance metrics',
};

const accentOptions = [
  { name: 'Iris', value: '#5b4bd8' },
  { name: 'Violet', value: '#6d5ef2' },
  { name: 'Ocean', value: '#0ea5e9' },
  { name: 'Jade', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#ec4899' },
  { name: 'Ember', value: '#f97316' },
  { name: 'Graphite', value: '#64748b' },
];

export function PreferencesSettings() {
  const { state, update, theme, setTheme } = useApp();
  const { toast } = useToast();
  const widgets = state.preferences.dashboardWidgets;

  const setWidget = (key: string) => {
    update('preferences', { ...state.preferences, dashboardWidgets: { ...widgets, [key]: !widgets[key] } });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        index="05"
        title="Preferences"
        description="Appearance, accent color and the composition of your dashboard."
        action={<Badge variant="brand" dot>Personal</Badge>}
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px]">
        <Panel>
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-[11px] font-semibold text-fg">Live preview</p>
            <div className="inline-flex rounded-lg border border-line bg-bg p-0.5">
              {(['light', 'dark'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => setTheme(option)}
                  aria-pressed={theme === option}
                  className={cn(
                    'inline-flex h-6 items-center gap-1 rounded-md px-2 text-[10px] font-medium capitalize transition-all',
                    theme === option ? 'bg-surface text-fg shadow-sm' : 'text-muted hover:text-fg',
                  )}
                >
                  {option === 'light' ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="p-4">
            <div className="rounded-xl border border-line bg-bg p-2.5 shadow-inner">
              <div className="flex items-center gap-1 border-b border-line pb-2">
                <span className="h-1.5 w-1.5 rounded-full bg-negative/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-warning/70" />
                <span className="h-1.5 w-1.5 rounded-full bg-positive/70" />
                <span className="ml-2 h-1.5 w-28 rounded-full bg-fg/10" />
                <span className="ml-auto h-1.5 w-8 rounded-full bg-fg/10" />
              </div>
              <div className="mt-2 flex gap-2">
                <div className="w-11 space-y-1.5 rounded-lg bg-surface p-1.5">
                  <div className="h-1.5 rounded-full bg-brand/70" />
                  {[0, 1, 2, 3, 4].map((index) => (
                    <div key={index} className="h-1.5 rounded-full bg-fg/[0.08]" />
                  ))}
                  <div className="pt-3">
                    <div className="h-3 w-3 rounded-full bg-fg/10" />
                  </div>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="h-2 w-24 rounded-full bg-fg/20" />
                    <div className="h-4 w-12 rounded-md bg-brand" />
                  </div>
                  <div className="flex gap-2">
                    {[0, 1, 2].map((index) => (
                      <div key={index} className="flex-1 rounded-lg border border-line bg-surface p-1.5">
                        <div className="h-1 w-6 rounded-full bg-fg/10" />
                        <div className="mt-1 h-2 w-9 rounded-full bg-fg/25" />
                        <div className="mt-1 h-1 w-5 rounded-full bg-positive/50" />
                      </div>
                    ))}
                  </div>
                  <div className="flex h-20 items-end gap-1 rounded-lg border border-line bg-surface p-2">
                    {[38, 52, 44, 66, 58, 82, 72, 90].map((height, index) => (
                      <div key={index} className="flex-1 rounded-t bg-brand/55" style={{ height: `${height}%` }} />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-8 rounded-lg border border-line bg-surface p-1.5">
                      <div className="h-1 w-8 rounded-full bg-fg/10" />
                      <div className="mt-1 h-1.5 w-12 rounded-full bg-fg/20" />
                    </div>
                    <div className="h-8 rounded-lg border border-line bg-surface p-1.5">
                      <div className="h-1 w-8 rounded-full bg-fg/10" />
                      <div className="mt-1 h-1.5 w-12 rounded-full bg-fg/20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[9.5px] text-faint">A miniature of your workspace using the current theme and accent.</p>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-4">
            <p className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-wider text-faint"><Palette className="h-3 w-3" /> Accent</p>
            <div className="mt-2 space-y-0.5">
              {accentOptions.map((accent) => {
                const active = state.preferences.accent === accent.value;
                return (
                  <button
                    key={accent.value}
                    onClick={() => {
                      update('preferences', { ...state.preferences, accent: accent.value });
                      toast({ title: `Accent set to ${accent.name}`, variant: 'success', duration: 1600 });
                    }}
                    aria-pressed={active}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left text-[11px] transition-colors hover:bg-fg/[0.04]',
                      active ? 'text-fg' : 'text-muted',
                    )}
                  >
                    <span className="h-3 w-3 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: accent.value }} />
                    <span className="flex-1">{accent.name}</span>
                    {active && <Check className="h-3 w-3 text-brand" />}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel className="p-4">
            <p className="font-mono text-[8.5px] uppercase tracking-wider text-faint">Reset</p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-muted">Restore default accent, widgets and notification preferences. Theme stays as-is.</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-2.5 w-full"
              onClick={() => {
                update('preferences', { ...seedState.preferences });
                toast({ title: 'Preferences reset', description: 'Theme was left unchanged.', variant: 'success' });
              }}
            >
              Reset preferences
            </Button>
          </Panel>
        </div>
      </div>

      <Panel>
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div>
            <h3 className="text-[12px] font-semibold text-fg">Dashboard widgets</h3>
            <p className="mt-0.5 text-[10.5px] text-muted">Choose what appears on your Overview page.</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => update('preferences', { ...state.preferences, dashboardWidgets: Object.fromEntries(Object.keys(widgetLabels).map((key) => [key, true])) })}
          >
            Show all
          </Button>
        </div>
        <div className="grid sm:grid-cols-2">
          {Object.entries(widgetLabels).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5 sm:odd:border-r">
              <span className="text-[11.5px] font-medium text-fg">{label}</span>
              <Switch checked={!!widgets[key]} onChange={() => setWidget(key)} label={label} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <div className="border-b border-line px-4 py-3">
          <h3 className="text-[12px] font-semibold text-fg">Keyboard shortcuts</h3>
          <p className="mt-0.5 text-[10.5px] text-muted">Move faster around Velora.</p>
        </div>
        <div className="grid gap-0 px-4 sm:grid-cols-2">
          {[
            { keys: ['⌘', 'K'], label: 'Open command palette' },
            { keys: ['⌘', ','], label: 'Open account settings' },
            { keys: ['Esc'], label: 'Close modal or palette' },
            { keys: ['↵'], label: 'Confirm selection' },
          ].map((shortcut) => (
            <div key={shortcut.label} className="flex items-center justify-between gap-2 border-b border-line py-2.5 sm:odd:border-r sm:odd:pr-4 sm:even:pl-4">
              <span className="text-[11px] text-muted">{shortcut.label}</span>
              <span className="flex items-center gap-1">{shortcut.keys.map((key) => <Kbd key={key}>{key}</Kbd>)}</span>
            </div>
          ))}
        </div>
      </Panel>

      <div className="flex items-center gap-1.5 text-[10px] text-faint">
        <Globe className="h-3 w-3" /> Preferences are stored locally in your browser.
      </div>
    </div>
  );
}
