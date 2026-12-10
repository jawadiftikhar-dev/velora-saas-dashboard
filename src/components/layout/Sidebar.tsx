import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronsUpDown,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Building2,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { cn } from '@/lib/utils';
import { Avatar, Button, Progress, Tooltip } from '@/components/ui/primitives';
import { Dropdown, MenuItem, MenuLabel, MenuSeparator } from '@/components/ui/overlays';
import { navSections } from './navigation';

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const { state } = useApp();
  const navigate = useNavigate();

  const unreadNotifications = state.notifications.filter((notification) => !notification.read).length;
  const unreadMessages = state.conversations.reduce((total, conversation) => total + conversation.unread, 0);

  const badgeFor = (to: string): number => {
    if (to === '/notifications') return unreadNotifications;
    if (to === '/messages') return unreadMessages;
    return 0;
  };

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden" onClick={onMobileClose} aria-hidden />}
      <aside
        aria-label="Main navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-line bg-surface transition-all duration-200 lg:translate-x-0',
          collapsed ? 'lg:w-[72px]' : 'lg:w-[264px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <button
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-[74px] z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition-colors hover:text-fg lg:flex"
        >
          {collapsed ? <PanelLeftOpen className="h-3 w-3" /> : <PanelLeftClose className="h-3 w-3" />}
        </button>

        <div className={cn('flex h-14 items-center gap-2.5 border-b border-line px-3', collapsed && 'lg:justify-center lg:px-0')}>
          <Link to="/" className="flex min-w-0 items-center gap-2.5" aria-label="Velora home">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c6bff] to-[#4f3ddb] text-[13px] font-bold text-white shadow-sm">
              V
            </span>
            <span className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <span className="block truncate text-[13px] font-semibold tracking-tight text-fg">{state.workspace.name}</span>
              <span className="block text-[10px] font-medium text-muted">{state.workspace.plan} plan</span>
            </span>
          </Link>
          <div className={cn('ml-auto', collapsed && 'lg:hidden')}>
            <Dropdown
              width="w-56"
              trigger={
                <button aria-label="Workspace menu" className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                  <ChevronsUpDown className="h-3.5 w-3.5" />
                </button>
              }
            >
              <MenuLabel>Workspace</MenuLabel>
              <div className="flex items-center gap-2 rounded-lg bg-brand/[0.06] px-2.5 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-[11px] font-bold text-white">V</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-fg">{state.workspace.name}</p>
                  <p className="text-[10px] text-muted">{state.members.length} members</p>
                </div>
                <Check className="h-3.5 w-3.5 text-brand" />
              </div>
              <MenuSeparator />
              <MenuItem icon={<Building2 className="h-3.5 w-3.5" />} onClick={() => navigate('/settings/workspace')}>
                Workspace settings
              </MenuItem>
              <MenuItem icon={<UserPlus className="h-3.5 w-3.5" />} onClick={() => navigate('/team?invite=1')}>
                Invite people
              </MenuItem>
              <MenuItem icon={<Settings className="h-3.5 w-3.5" />} onClick={() => navigate('/settings/preferences')}>
                Preferences
              </MenuItem>
            </Dropdown>
          </div>
          <button
            onClick={onMobileClose}
            aria-label="Close navigation"
            className="ml-auto rounded-md p-1 text-faint hover:bg-fg/5 hover:text-fg lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav
          aria-label="Primary"
          className={cn(
            'flex-1 overflow-y-auto px-2.5 py-4 scrollbar-thin',
            collapsed ? 'space-y-5 lg:space-y-1.5' : 'space-y-5',
          )}
        >
          {navSections.map((section) => (
            <div
              key={section.label}
              className={cn(
                collapsed && 'lg:border-t lg:border-line/70 lg:pt-2 first:lg:border-0 first:lg:pt-0',
              )}
            >
              <p className={cn('mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-faint', collapsed && 'lg:hidden')}>
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const badge = badgeFor(item.to);
                  const Icon = item.icon;
                  const link = (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onMobileClose}
                      aria-label={item.label}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[12.5px] font-medium transition-colors',
                          collapsed && 'lg:h-9 lg:justify-center lg:px-0 lg:py-0',
                          isActive
                            ? 'bg-brand/10 text-brand'
                            : 'text-muted hover:bg-fg/[0.04] hover:text-fg',
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                      {badge > 0 && (
                        <span className={cn('rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-brand', collapsed && 'lg:hidden')}>
                          {badge}
                        </span>
                      )}
                    </NavLink>
                  );
                  return link;
                })}
              </div>
            </div>
          ))}
        </nav>

        {collapsed && (
          <div className="hidden px-2.5 pb-2 lg:flex lg:justify-center">
            <Tooltip label="Upgrade plan" side="right">
              <button
                onClick={() => navigate('/billing')}
                aria-label="Upgrade plan"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/10 text-brand transition-colors hover:bg-brand/15"
              >
                <Sparkles className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        )}

        <div className={cn('px-2.5 pb-2', collapsed && 'lg:hidden')}>
          <div className="rounded-xl border border-line bg-gradient-to-br from-brand/[0.08] to-transparent p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-fg">
              <Sparkles className="h-3.5 w-3.5 text-brand" /> Business plan
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-muted">8 of 10 seats used. Invite your team or manage your plan.</p>
            <Progress value={80} className="mt-2" />
            <Button variant="primary" size="sm" className="mt-2.5 w-full" onClick={() => navigate('/billing')}>
              Manage plan
            </Button>
          </div>
        </div>

        <div className="border-t border-line p-2">
          <div className={cn('flex items-center gap-2 rounded-lg px-1.5 py-1.5', collapsed && 'lg:justify-center lg:px-0')}>
            <Link
              to="/profile"
              className={cn('flex min-w-0 flex-1 items-center gap-2', collapsed && 'lg:flex-none lg:justify-center')}
              aria-label="Open profile"
            >
              <Avatar name={state.profile.name} color={state.profile.avatarColor} size="sm" />
              <span className={cn('min-w-0', collapsed && 'lg:hidden')}>
                <span className="block truncate text-[12px] font-medium text-fg">{state.profile.name}</span>
                <span className="block truncate text-[10px] text-muted">{state.profile.email}</span>
              </span>
            </Link>
            <Link
              to="/settings/account"
              aria-label="Account settings"
              className={cn('rounded-md p-1.5 text-faint transition-colors hover:bg-fg/5 hover:text-fg', collapsed && 'lg:hidden')}
            >
              <Settings className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
