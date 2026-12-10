import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  AtSign,
  Bell,
  Check,
  CreditCard,
  FolderKanban,
  Mail,
  Settings,
  Shield,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AppNotification } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, timeAgo } from '@/lib/utils';
import { Badge, Button, Card, CardHeader, Switch, Tabs, Tooltip } from '@/components/ui/primitives';
import { ConfirmDialog } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';

const typeMeta: Record<string, { icon: React.ReactNode; className: string; label: string }> = {
  mention: { icon: <AtSign className="h-3.5 w-3.5" />, className: 'border-brand/30 bg-brand/10 text-brand', label: 'Mention' },
  billing: { icon: <CreditCard className="h-3.5 w-3.5" />, className: 'border-positive/30 bg-positive/10 text-positive', label: 'Billing' },
  project: { icon: <FolderKanban className="h-3.5 w-3.5" />, className: 'border-sky-500/30 bg-sky-500/10 text-sky-500', label: 'Project' },
  security: { icon: <Shield className="h-3.5 w-3.5" />, className: 'border-warning/30 bg-warning/10 text-warning', label: 'Security' },
  system: { icon: <Sparkles className="h-3.5 w-3.5" />, className: 'border-line bg-fg/[0.04] text-muted', label: 'System' },
};

const dayDiff = (iso: string) => {
  const start = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((start(new Date()) - start(new Date(iso))) / 86_400_000);
};

export default function Notifications() {
  const { state, update, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [clearOpen, setClearOpen] = useState(false);

  const unread = state.notifications.filter((notification) => !notification.read).length;

  const filtered = useMemo(() => {
    return state.notifications.filter((notification) => {
      if (filter === 'all') return true;
      if (filter === 'unread') return !notification.read;
      return notification.type === filter;
    });
  }, [state.notifications, filter]);

  const groups = useMemo(() => {
    const map: Record<string, AppNotification[]> = { Today: [], Yesterday: [], Earlier: [] };
    filtered
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .forEach((notification) => {
        const diff = dayDiff(notification.createdAt);
        map[diff <= 0 ? 'Today' : diff === 1 ? 'Yesterday' : 'Earlier'].push(notification);
      });
    return Object.entries(map).filter(([, items]) => items.length > 0);
  }, [filtered]);

  const linkFor = (notification: AppNotification) => {
    if (notification.type === 'billing') return '/billing';
    if (notification.type === 'project') return '/projects';
    if (notification.type === 'security') return '/settings/security';
    if (notification.type === 'mention') return '/messages';
    return '/analytics';
  };

  const markAllRead = () => {
    state.notifications.forEach((notification) => {
      if (!notification.read) updateItem('notifications', notification.id, { read: true });
    });
    toast({ title: 'All notifications marked as read', variant: 'success' });
  };

  const emailPrefs = state.preferences.emailNotifications;
  const pushPrefs = state.preferences.pushNotifications;

  const setEmailPref = (key: string, value: boolean) => {
    update('preferences', { ...state.preferences, emailNotifications: { ...emailPrefs, [key]: value } });
  };
  const setPushPref = (key: string, value: boolean) => {
    update('preferences', { ...state.preferences, pushNotifications: { ...pushPrefs, [key]: value } });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        description={unread ? `${unread} unread notification${unread > 1 ? 's' : ''} across your workspace.` : 'You’re all caught up.'}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Settings className="h-3.5 w-3.5" />} onClick={() => navigate('/settings/notifications')}>
              Settings
            </Button>
            <Button variant="primary" leftIcon={<Check className="h-3.5 w-3.5" />} onClick={markAllRead} disabled={unread === 0}>
              Mark all read
            </Button>
          </>
        }
      />

      <Tabs
        value={filter}
        onChange={setFilter}
        tabs={[
          { value: 'all', label: 'All', count: state.notifications.length },
          { value: 'unread', label: 'Unread', count: unread },
          { value: 'mention', label: 'Mentions', count: state.notifications.filter((notification) => notification.type === 'mention').length },
          { value: 'billing', label: 'Billing', count: state.notifications.filter((notification) => notification.type === 'billing').length },
          { value: 'project', label: 'Projects', count: state.notifications.filter((notification) => notification.type === 'project').length },
          { value: 'security', label: 'Security', count: state.notifications.filter((notification) => notification.type === 'security').length },
        ]}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {groups.length === 0 ? (
            <Card>
              <EmptyState
                icon={<Bell className="h-5 w-5" />}
                title={filter === 'unread' ? 'No unread notifications' : 'Nothing here'}
                description={filter === 'unread' ? 'You’re all caught up. New activity will show up here.' : 'Try a different filter to see more activity.'}
                action={<Button variant="secondary" size="sm" onClick={() => setFilter('all')}>Show all notifications</Button>}
              />
            </Card>
          ) : (
            groups.map(([label, items]) => (
              <div key={label}>
                <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-faint">{label}</p>
                <Card className="divide-y divide-line overflow-hidden">
                  {items.map((notification) => {
                    const meta = typeMeta[notification.type] ?? typeMeta.system;
                    return (
                      <div
                        key={notification.id}
                        className={cn('group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-fg/[0.02]', !notification.read && 'bg-brand/[0.025]')}
                      >
                        <span className={cn('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border', meta.className)}>{meta.icon}</span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className={cn('text-[12px] leading-snug', notification.read ? 'font-medium text-muted' : 'font-semibold text-fg')}>{notification.title}</p>
                            {!notification.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{notification.description}</p>
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-faint">
                            <span>{timeAgo(notification.createdAt)}</span>
                            <span className="text-line">·</span>
                            <span>{meta.label}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                          <Tooltip label={notification.read ? 'Mark unread' : 'Mark read'}>
                            <button
                              aria-label={notification.read ? 'Mark unread' : 'Mark read'}
                              onClick={() => updateItem('notifications', notification.id, { read: !notification.read })}
                              className="rounded-md p-1.5 text-faint transition-colors hover:bg-fg/5 hover:text-fg"
                            >
                              {notification.read ? <Mail className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                            </button>
                          </Tooltip>
                          <Tooltip label="Open">
                            <button
                              aria-label="Open notification"
                              onClick={() => {
                                updateItem('notifications', notification.id, { read: true });
                                navigate(linkFor(notification));
                              }}
                              className="rounded-md p-1.5 text-faint transition-colors hover:bg-fg/5 hover:text-fg"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </Tooltip>
                          <Tooltip label="Delete">
                            <button
                              aria-label="Delete notification"
                              onClick={() => removeItem('notifications', notification.id)}
                              className="rounded-md p-1.5 text-faint transition-colors hover:bg-negative/10 hover:text-negative"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </Tooltip>
                        </div>
                      </div>
                    );
                  })}
                </Card>
              </div>
            ))
          )}

          {state.notifications.some((notification) => notification.read) && (
            <div className="flex justify-end">
              <Button variant="ghost" size="sm" leftIcon={<Trash2 className="h-3 w-3" />} onClick={() => setClearOpen(true)}>
                Delete all read
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Email notifications" description="Sent to your account email" />
            <div className="divide-y divide-line">
              {[
                { key: 'mentions', label: 'Mentions & replies', hint: 'When someone mentions you' },
                { key: 'billing', label: 'Billing updates', hint: 'Invoices, payments and failures' },
                { key: 'security', label: 'Security alerts', hint: 'New sign-ins and changes' },
                { key: 'productUpdates', label: 'Product updates', hint: 'New features and releases' },
                { key: 'weeklyDigest', label: 'Weekly digest', hint: 'A Monday summary' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-medium text-fg">{item.label}</p>
                    <p className="text-[10px] text-faint">{item.hint}</p>
                  </div>
                  <Switch checked={!!emailPrefs[item.key]} onChange={(value) => setEmailPref(item.key, value)} label={item.label} />
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Push notifications" description="In-app and device alerts" />
            <div className="divide-y divide-line">
              {[
                { key: 'mentions', label: 'Mentions' },
                { key: 'assignments', label: 'Task assignments' },
                { key: 'billing', label: 'Billing' },
                { key: 'security', label: 'Security' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <p className="text-[11.5px] font-medium text-fg">{item.label}</p>
                  <Switch checked={!!pushPrefs[item.key]} onChange={(value) => setPushPref(item.key, value)} label={item.label} />
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-2.5">
              <p className="text-[10px] text-faint">Changes are saved automatically to this workspace.</p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Badge variant="brand" dot>Inbox summary</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg border border-line bg-bg/50 py-2">
                <p className="text-lg font-semibold text-fg">{unread}</p>
                <p className="text-[9.5px] uppercase tracking-wide text-faint">Unread</p>
              </div>
              <div className="rounded-lg border border-line bg-bg/50 py-2">
                <p className="text-lg font-semibold text-fg">{state.notifications.length}</p>
                <p className="text-[9.5px] uppercase tracking-wide text-faint">Total</p>
              </div>
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-muted">Notifications older than 30 days are automatically archived.</p>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        onConfirm={() => {
          state.notifications.filter((notification) => notification.read).forEach((notification) => removeItem('notifications', notification.id));
          toast({ title: 'Read notifications cleared', variant: 'success' });
        }}
        title="Delete read notifications"
        description="All notifications you’ve already read will be removed. Unread items stay in your inbox."
        confirmLabel="Delete read"
      />
    </div>
  );
}
