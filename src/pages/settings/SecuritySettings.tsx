import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Laptop,
  Lock,
  Mail,
  MessageSquare,
  Plug,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, downloadFile, formatDate, uid, useLocalStorage } from '@/lib/utils';
import { Badge, Button, Field, Input, Switch } from '@/components/ui/primitives';
import { ConfirmDialog, Modal } from '@/components/ui/overlays';
import { Panel, PanelHeader, SectionHeader } from './settings-ui';

interface Session {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current: boolean;
}

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  created: string;
  lastUsed: string;
}

const seedSessions: Session[] = [
  { id: 's_1', device: 'MacBook Pro · Chrome', location: 'San Francisco, US', lastActive: 'Active now', current: true },
  { id: 's_2', device: 'iPhone 15 · Safari', location: 'San Francisco, US', lastActive: '2 hours ago', current: false },
  { id: 's_3', device: 'Windows · Edge', location: 'Austin, US', lastActive: 'Yesterday', current: false },
];

const seedKeys: ApiKey[] = [
  { id: 'k_1', name: 'Production', prefix: 'vlr_live_8f2a', created: '2026-10-12', lastUsed: '2026-12-06' },
  { id: 'k_2', name: 'Staging', prefix: 'vlr_test_3c9d', created: '2026-11-02', lastUsed: '2026-11-30' },
];

const recoveryCodes = ['7F2K-9QXA', 'M4PD-1ZTR', 'H8WN-6BVC', 'L3QS-8YKD', 'R9TF-2NMP', 'C6VX-5JHL', 'B1ZG-7RWE', 'K5HY-4DQA'];

export function SecuritySettings() {
  const { toast } = useToast();
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [twoFactor, setTwoFactor] = useLocalStorage('velora-2fa-enabled', true);
  const [codesOpen, setCodesOpen] = useState(false);
  const [sessions, setSessions] = useLocalStorage<Session[]>('velora-sessions', seedSessions);
  const [keys, setKeys] = useLocalStorage<ApiKey[]>('velora-api-keys', seedKeys);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyName, setKeyName] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [revokeKey, setRevokeKey] = useState<ApiKey | null>(null);

  const strength = useMemo(() => {
    const value = password.next;
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return score;
  }, [password.next]);
  const strengthLabels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['bg-negative', 'bg-negative', 'bg-warning', 'bg-brand', 'bg-positive'];

  const copy = async (text: string, label = 'Copied to clipboard') => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: label, variant: 'success' });
    } catch {
      toast({ title: 'Could not copy', variant: 'error' });
    }
  };

  const closeKeyModal = () => {
    setKeyOpen(false);
    setKeyName('');
    setGeneratedKey('');
  };

  const securityScore = Math.min(
    100,
    40 + (twoFactor ? 25 : 0) + Math.max(0, 15 - sessions.length * 2) + Math.max(0, 10 - keys.length),
  );
  const scoreLabel =
    securityScore >= 80 ? 'Strong posture' : securityScore >= 60 ? 'Good posture' : 'Needs attention';
  const scoreCircumference = 2 * Math.PI * 27;

  return (
    <div className="space-y-4">
      <SectionHeader
        index="03"
        title="Security"
        description="Password, two-factor authentication, sessions and API access."
        action={
          <Badge variant={twoFactor ? 'success' : 'warning'} dot>
            {twoFactor ? 'No issues detected' : 'Action recommended'}
          </Badge>
        }
      />

      <Panel className="mb-4">
        <div className="grid gap-4 p-4 md:grid-cols-[auto_1fr] md:items-center">
          <div className="flex items-center gap-3.5">
            <div className="relative h-16 w-16 shrink-0">
              <svg
                viewBox="0 0 64 64"
                className="h-16 w-16 -rotate-90"
                role="img"
                aria-label={`Security score ${securityScore} out of 100`}
              >
                <circle cx="32" cy="32" r="27" fill="none" stroke="rgb(var(--line))" strokeWidth="5" />
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  fill="none"
                  stroke="rgb(var(--brand))"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${(scoreCircumference * securityScore) / 100} ${scoreCircumference}`}
                />
              </svg>
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-semibold text-fg">{securityScore}</span>
                <span className="text-[7.5px] uppercase tracking-wide text-faint">score</span>
              </span>
            </div>
            <div>
              <p className="text-[12px] font-semibold text-fg">{scoreLabel}</p>
              <p className="mt-0.5 max-w-[190px] text-[10.5px] leading-relaxed text-muted">
                Keep 2FA enabled and review unfamiliar sessions regularly.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: '2FA', value: twoFactor ? 'Enabled' : 'Off' },
              { label: 'Sessions', value: `${sessions.length} active` },
              { label: 'API keys', value: `${keys.length} live` },
              { label: 'Recovery', value: twoFactor ? 'Ready' : 'Set up' },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-line bg-bg/50 px-2.5 py-2">
                <p className="font-mono text-[8px] uppercase tracking-wider text-faint">{item.label}</p>
                <p className="mt-0.5 text-[10.5px] font-medium text-fg">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Password" description="Use at least 8 characters with a mix of letters, numbers and symbols." />
        <form
          className="space-y-3.5 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const errors: Record<string, string> = {};
            if (!password.current) errors.current = 'Enter your current password.';
            if (password.next.length < 8) errors.next = 'New password must be at least 8 characters.';
            if (password.confirm !== password.next) errors.confirm = 'Passwords do not match.';
            setPasswordErrors(errors);
            if (Object.keys(errors).length) return;
            toast({ title: 'Password updated', description: 'Use your new password next time you sign in.', variant: 'success' });
            setPassword({ current: '', next: '', confirm: '' });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Current password" error={passwordErrors.current} className="sm:col-span-2">
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password.current}
                  invalid={!!passwordErrors.current}
                  onChange={(event) => setPassword({ ...password, current: event.target.value })}
                  placeholder="Enter current password"
                  className="pr-10"
                  autoComplete="current-password"
                  aria-label="Current password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide passwords' : 'Show passwords'} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint hover:text-fg">
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </Field>
            <Field label="New password" error={passwordErrors.next}>
              <Input type={showPassword ? 'text' : 'password'} value={password.next} invalid={!!passwordErrors.next} onChange={(event) => setPassword({ ...password, next: event.target.value })} autoComplete="new-password" placeholder="At least 8 characters" />
            </Field>
            <Field label="Confirm new password" error={passwordErrors.confirm}>
              <Input type={showPassword ? 'text' : 'password'} value={password.confirm} invalid={!!passwordErrors.confirm} onChange={(event) => setPassword({ ...password, confirm: event.target.value })} autoComplete="new-password" placeholder="Repeat new password" />
            </Field>
          </div>
          {password.next && (
            <div className="flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {[0, 1, 2, 3].map((index) => (
                  <span key={index} className={cn('h-1 flex-1 rounded-full', index < strength ? strengthColors[strength] : 'bg-fg/10')} />
                ))}
              </div>
              <span className="w-16 text-right text-[10px] font-medium text-muted">{strengthLabels[strength]}</span>
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="sm" leftIcon={<Lock className="h-3 w-3" />}>Update password</Button>
          </div>
        </form>
      </Panel>

      <Panel>
        <PanelHeader
          title="Two-factor authentication"
          description="Protect your account with an authenticator app."
          action={<Badge variant={twoFactor ? 'success' : 'neutral'} dot>{twoFactor ? 'Enabled' : 'Disabled'}</Badge>}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-start gap-2.5">
            <span className={cn('flex h-8 w-8 items-center justify-center rounded-lg', twoFactor ? 'bg-positive/10 text-positive' : 'bg-fg/[0.05] text-muted')}>
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12px] font-medium text-fg">Authenticator app</p>
              <p className="mt-0.5 text-[11px] text-muted">{twoFactor ? 'Configured with an authenticator app. Recovery codes available.' : 'Add a second step when signing in on a new device.'}</p>
              {twoFactor && (
                <Button variant="ghost" size="sm" className="mt-1 -ml-2" onClick={() => setCodesOpen(true)}>
                  View recovery codes
                </Button>
              )}
            </div>
          </div>
          <Switch
            checked={twoFactor}
            label="Two-factor authentication"
            onChange={(value) => {
              setTwoFactor(value);
              toast({ title: value ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled', variant: value ? 'success' : 'warning' });
            }}
          />
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Active sessions" description="Devices signed in to your account." action={<Badge variant="outline">{sessions.length} sessions</Badge>} />
        <div className="divide-y divide-line">
          {sessions.map((session) => (
            <div key={session.id} className="flex flex-wrap items-center gap-2.5 px-4 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-bg text-muted">
                {session.device.includes('iPhone') ? <Smartphone className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-fg">
                  {session.device}
                  {session.current && <Badge variant="success">This device</Badge>}
                </p>
                <p className="text-[10px] text-faint">{session.location} · {session.lastActive}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={session.current}
                className="text-negative hover:bg-negative/10 hover:text-negative"
                onClick={() => {
                  setSessions(sessions.filter((entry) => entry.id !== session.id));
                  toast({ title: 'Session revoked', description: session.device, variant: 'success' });
                }}
              >
                Revoke
              </Button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <PanelHeader
          title="API keys"
          description="Authenticate scripts and integrations."
          action={<Button variant="secondary" size="sm" leftIcon={<Plus className="h-3 w-3" />} onClick={() => setKeyOpen(true)}>Create key</Button>}
        />
        <div className="divide-y divide-line">
          {keys.length === 0 && <p className="px-4 py-6 text-center text-[11px] text-muted">No API keys yet.</p>}
          {keys.map((key) => (
            <div key={key.id} className="flex flex-wrap items-center gap-2.5 px-4 py-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-bg text-muted"><KeyRound className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[11.5px] font-medium text-fg">{key.name}</p>
                <p className="font-mono text-[10px] text-faint">{key.prefix}••••••••</p>
              </div>
              <div className="hidden text-right text-[10px] text-faint sm:block">
                <p>Created {formatDate(key.created, { month: 'short', day: 'numeric' })}</p>
                <p>Last used {key.lastUsed === 'Never' ? 'never' : formatDate(key.lastUsed, { month: 'short', day: 'numeric' })}</p>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Copy API key prefix" onClick={() => copy(key.prefix, 'Key prefix copied')}>
                <Copy className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon-sm" aria-label="Revoke API key" className="text-faint hover:text-negative" onClick={() => setRevokeKey(key)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      </Panel>

      <Modal
        open={codesOpen}
        onClose={() => setCodesOpen(false)}
        title="Recovery codes"
        description="Each code can be used once if you lose access to your authenticator."
        footer={
          <>
            <Button variant="ghost" onClick={() => downloadFile('velora-recovery-codes.txt', recoveryCodes.join('\n'), 'text/plain')} leftIcon={<Download className="h-3 w-3" />}>Download</Button>
            <Button variant="primary" onClick={() => copy(recoveryCodes.join('\n'), 'Recovery codes copied')}>Copy codes</Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          {recoveryCodes.map((code) => (
            <span key={code} className="rounded-md border border-line bg-bg/50 px-2.5 py-1.5 text-center font-mono text-[11px] text-fg">{code}</span>
          ))}
        </div>
        <p className="mt-3 rounded-lg bg-warning/5 px-3 py-2 text-[10.5px] leading-relaxed text-warning">Store these codes somewhere safe. They are the only way back in if you lose your authenticator device.</p>
      </Modal>

      <Modal
        open={keyOpen}
        onClose={closeKeyModal}
        title={generatedKey ? 'API key created' : 'Create API key'}
        description={generatedKey ? 'Copy your key now. You won’t be able to see it again.' : 'Give the key a name so you can recognize it later.'}
        footer={
          generatedKey ? (
            <Button variant="primary" onClick={closeKeyModal}>Done</Button>
          ) : (
            <>
              <Button variant="ghost" onClick={closeKeyModal}>Cancel</Button>
              <Button
                variant="primary"
                disabled={!keyName.trim()}
                onClick={() => {
                  const full = `vlr_live_${Array.from({ length: 24 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')}`;
                  setKeys([{ id: uid('key'), name: keyName.trim(), prefix: full.slice(0, 13), created: new Date().toISOString().slice(0, 10), lastUsed: 'Never' }, ...keys]);
                  setGeneratedKey(full);
                }}
              >
                Create key
              </Button>
            </>
          )
        }
      >
        {generatedKey ? (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 rounded-lg border border-positive/25 bg-positive/5 px-3 py-2 text-[11px] text-positive">
              <CheckCircle2 className="h-3.5 w-3.5" /> Key created successfully
            </div>
            <div className="flex items-center gap-1.5">
              <Input readOnly value={generatedKey} className="font-mono text-[11px]" onFocus={(event) => event.target.select()} />
              <Button variant="secondary" size="icon" aria-label="Copy generated key" onClick={() => copy(generatedKey, 'API key copied')}><Copy className="h-3.5 w-3.5" /></Button>
            </div>
            <p className="text-[10.5px] leading-relaxed text-muted">Treat this key like a password. Anyone with it can read and modify workspace data through the API.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Key name">
              <Input value={keyName} onChange={(event) => setKeyName(event.target.value)} placeholder="e.g. Production server" autoFocus />
            </Field>
            <div className="rounded-lg border border-line bg-bg/50 p-3 text-[10.5px] leading-relaxed text-muted">
              Keys inherit the permissions of the person who created them. Revoke unused keys regularly.
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!revokeKey}
        onClose={() => setRevokeKey(null)}
        onConfirm={() => {
          if (!revokeKey) return;
          setKeys(keys.filter((key) => key.id !== revokeKey.id));
          toast({ title: 'API key revoked', description: revokeKey.name, variant: 'success' });
        }}
        title="Revoke API key"
        description={`“${revokeKey?.name}” will stop working immediately. This cannot be undone.`}
        confirmLabel="Revoke key"
      />
    </div>
  );
}

export function NotificationSettings() {
  const { state, update } = useApp();
  const navigate = useNavigate();
  const emailPrefs = state.preferences.emailNotifications;
  const pushPrefs = state.preferences.pushNotifications;

  const setEmail = (key: string, value: boolean) =>
    update('preferences', { ...state.preferences, emailNotifications: { ...emailPrefs, [key]: value } });
  const setPush = (key: string, value: boolean) =>
    update('preferences', { ...state.preferences, pushNotifications: { ...pushPrefs, [key]: value } });

  const emailRows = [
    { key: 'mentions', label: 'Mentions & replies', hint: 'When someone mentions you in a task, message or comment.' },
    { key: 'billing', label: 'Billing updates', hint: 'Invoices, successful payments and failed charges.' },
    { key: 'security', label: 'Security alerts', hint: 'New sign-ins, password changes and API key events.' },
    { key: 'projectActivity', label: 'Project activity', hint: 'Status changes and milestones on projects you follow.' },
    { key: 'productUpdates', label: 'Product updates', hint: 'Feature releases and improvements.' },
    { key: 'weeklyDigest', label: 'Weekly digest', hint: 'A Monday summary of workspace activity.' },
  ];

  const pushRows = [
    { key: 'mentions', label: 'Mentions', hint: 'Direct @mentions and replies.' },
    { key: 'assignments', label: 'Task assignments', hint: 'When a task is assigned to you.' },
    { key: 'billing', label: 'Billing', hint: 'Payment failures and renewal reminders.' },
    { key: 'security', label: 'Security', hint: 'Critical account alerts.' },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        index="04"
        title="Notifications"
        description="Choose what reaches you, and where."
        action={<Badge variant="outline">Auto-saved</Badge>}
      />
      <Panel>
        <PanelHeader title="Email notifications" description={`Delivered to ${state.profile.email}`} action={<Badge variant="brand"><Mail className="h-3 w-3" /> Email</Badge>} />
        <div className="divide-y divide-line">
          {emailRows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-fg">{row.label}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{row.hint}</p>
              </div>
              <Switch checked={!!emailPrefs[row.key]} onChange={(value) => setEmail(row.key, value)} label={row.label} />
            </div>
          ))}
        </div>
        <div className="border-t border-line px-4 py-2 text-[10px] text-faint">Changes save automatically.</div>
      </Panel>

      <Panel>
        <PanelHeader title="Push notifications" description="In-app and device alerts." action={<Badge variant="outline"><Bell className="h-3 w-3" /> Push</Badge>} />
        <div className="divide-y divide-line">
          {pushRows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-fg">{row.label}</p>
                <p className="mt-0.5 text-[10.5px] text-muted">{row.hint}</p>
              </div>
              <Switch checked={!!pushPrefs[row.key]} onChange={(value) => setPush(row.key, value)} label={row.label} />
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <div>
              <p className="text-[12px] font-medium text-fg">Marketing emails</p>
              <p className="mt-0.5 text-[10.5px] text-muted">Occasional product news and offers.</p>
            </div>
            <Switch
              checked={state.preferences.marketingEmails}
              label="Marketing emails"
              onChange={(value) => update('preferences', { ...state.preferences, marketingEmails: value })}
            />
          </div>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Delivery channels" description="Where notifications can reach you." />
        <div className="grid gap-2.5 p-4 sm:grid-cols-2">
          {[
            { icon: <Mail className="h-4 w-4" />, name: 'Email', detail: state.profile.email, status: 'Enabled', action: null },
            { icon: <Bell className="h-4 w-4" />, name: 'Push', detail: 'This browser', status: 'Enabled', action: null },
            { icon: <MessageSquare className="h-4 w-4" />, name: 'In-app', detail: 'Notification center', status: 'Always on', action: null },
            { icon: <Plug className="h-4 w-4" />, name: 'Slack', detail: '#velora-activity', status: 'Connected', action: () => navigate('/integrations') },
          ].map((channel) => (
            <div key={channel.name} className="flex items-center gap-2.5 rounded-lg border border-line bg-bg/50 px-3 py-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-fg/[0.04] text-muted">{channel.icon}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-fg">{channel.name}</p>
                <p className="truncate text-[9.5px] text-faint">{channel.detail}</p>
              </div>
              {channel.action ? (
                <button onClick={channel.action} className="text-[9.5px] font-medium text-brand hover:underline">Manage</button>
              ) : (
                <span className="text-[9.5px] text-positive">{channel.status}</span>
              )}
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
