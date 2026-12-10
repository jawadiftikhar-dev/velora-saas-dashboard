import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AtSign,
  Bell,
  ChevronDown,
  ChevronRight,
  CreditCard,
  FolderKanban,
  HelpCircle,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, timeAgo } from '@/lib/utils';
import { Avatar, Button, Kbd, Tooltip } from '@/components/ui/primitives';
import { Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';

const staticLabels: Record<string, string> = {
  analytics: 'Analytics',
  projects: 'Projects',
  tasks: 'Tasks',
  customers: 'Customers',
  billing: 'Billing',
  products: 'Products',
  team: 'Team',
  notifications: 'Notifications',
  messages: 'Messages',
  reports: 'Reports',
  integrations: 'Integrations',
  help: 'Help center',
  profile: 'Profile',
  settings: 'Settings',
  account: 'Account',
  workspace: 'Workspace',
  security: 'Security',
  preferences: 'Preferences',
};

const notificationIcons = {
  system: Sparkles,
  mention: AtSign,
  billing: CreditCard,
  project: FolderKanban,
  security: Shield,
};

export function Topbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const { state, theme, toggleTheme, updateItem } = useApp();
  const { toast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const unread = state.notifications.filter((notification) => !notification.read);

  const segments = location.pathname.split('/').filter(Boolean);
  const crumbs =
    segments.length === 0
      ? [{ label: 'Overview', to: '/' }]
      : segments.map((segment, index) => {
          const path = `/${segments.slice(0, index + 1).join('/')}`;
          const previous = segments[index - 1];
          let label = staticLabels[segment] ?? segment;
          if (previous === 'projects') label = state.projects.find((project) => project.id === segment)?.name ?? 'Project';
          if (previous === 'customers') label = state.customers.find((customer) => customer.id === segment)?.name ?? 'Customer';
          return { label, to: path };
        });

  const markAllRead = () => {
    state.notifications.forEach((notification) => {
      if (!notification.read) updateItem('notifications', notification.id, { read: true });
    });
    toast({ title: 'All notifications marked as read', variant: 'success' });
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-bg/80 px-3 backdrop-blur-md sm:px-5">
      <Button variant="ghost" size="icon-sm" onClick={onMenu} className="lg:hidden" aria-label="Open navigation">
        <Menu className="h-4 w-4" />
      </Button>

      <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1 md:flex">
        <Link to="/" className="text-xs font-medium text-muted transition-colors hover:text-fg">
          {state.workspace.name}
        </Link>
        {crumbs.map((crumb, index) => (
          <span key={crumb.to} className="flex min-w-0 items-center gap-1">
            <ChevronRight className="h-3 w-3 shrink-0 text-faint" />
            {index === crumbs.length - 1 ? (
              <span className="truncate text-xs font-medium text-fg">{crumb.label}</span>
            ) : (
              <Link to={crumb.to} className="truncate text-xs font-medium text-muted transition-colors hover:text-fg">
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>
      <span className="truncate text-xs font-medium text-fg md:hidden">{crumbs[crumbs.length - 1]?.label}</span>

      <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
        <button
          onClick={onSearch}
          className="hidden h-8 w-44 items-center gap-2 rounded-lg border border-line bg-surface/60 px-2.5 text-[11px] text-faint transition-colors hover:border-fg/20 hover:text-muted md:flex xl:w-60"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search or jump to…</span>
          <Kbd>⌘K</Kbd>
        </button>
        <Button variant="ghost" size="icon-sm" onClick={onSearch} className="md:hidden" aria-label="Search">
          <Search className="h-4 w-4" />
        </Button>

        <Tooltip label={theme === 'dark' ? 'Light mode' : 'Dark mode'}>
          <Button variant="ghost" size="icon-sm" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </Tooltip>

        <Dropdown
          width="w-[320px]"
          trigger={
            <button aria-label="Notifications" className="relative rounded-lg p-2 text-muted transition-colors hover:bg-fg/[0.05] hover:text-fg">
              <Bell className="h-4 w-4" />
              {unread.length > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
                </span>
              )}
            </button>
          }
        >
          <div className="flex items-center justify-between px-2 py-1.5">
            <p className="text-xs font-semibold text-fg">Notifications</p>
            <button onClick={markAllRead} className="text-[10px] font-medium text-brand hover:underline" disabled={!unread.length}>
              Mark all read
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto scrollbar-thin">
            {state.notifications.slice(0, 5).map((notification) => {
              const Icon = notificationIcons[notification.type];
              return (
                <button
                  key={notification.id}
                  onClick={() => {
                    updateItem('notifications', notification.id, { read: true });
                    navigate('/notifications');
                  }}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-fg/[0.04]',
                    !notification.read && 'bg-brand/[0.03]',
                  )}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand">
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11.5px] font-medium text-fg">{notification.title}</span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">{notification.description}</span>
                    <span className="mt-0.5 block text-[10px] text-faint">{timeAgo(notification.createdAt)}</span>
                  </span>
                  {!notification.read && <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />}
                </button>
              );
            })}
          </div>
          <MenuSeparator />
          <MenuItem icon={<Bell className="h-3.5 w-3.5" />} onClick={() => navigate('/notifications')}>
            View all notifications
          </MenuItem>
        </Dropdown>

        <Dropdown
          width="w-56"
          trigger={
            <button className="ml-0.5 flex items-center gap-1.5 rounded-full p-0.5 transition-colors hover:bg-fg/[0.05]">
              <Avatar name={state.profile.name} color={state.profile.avatarColor} size="sm" />
              <span className="sr-only">Account menu</span>
              <ChevronDown className="hidden h-3 w-3 text-faint sm:block" />
            </button>
          }
        >
          <div className="flex items-center gap-2.5 px-2.5 py-2">
            <Avatar name={state.profile.name} color={state.profile.avatarColor} size="md" />
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold text-fg">{state.profile.name}</p>
              <p className="truncate text-[10px] text-muted">{state.profile.email}</p>
            </div>
          </div>
          <MenuSeparator />
          <MenuItem icon={<User className="h-3.5 w-3.5" />} onClick={() => navigate('/profile')}>Profile</MenuItem>
          <MenuItem icon={<Settings className="h-3.5 w-3.5" />} onClick={() => navigate('/settings/account')} shortcut={<Kbd>⌘,</Kbd>}>
            Account settings
          </MenuItem>
          <MenuItem icon={<HelpCircle className="h-3.5 w-3.5" />} onClick={() => navigate('/help')}>Help center</MenuItem>
          <MenuSeparator />
          <MenuItem
            icon={<LogOut className="h-3.5 w-3.5" />}
            danger
            onClick={() => {
              navigate('/login');
              toast({ title: 'Signed out', description: 'See you next time.', variant: 'info' });
            }}
          >
            Sign out
          </MenuItem>
        </Dropdown>
      </div>
    </header>
  );
}
