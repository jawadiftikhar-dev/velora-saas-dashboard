import { Link, useLocation } from 'react-router-dom';
import { Bell, Building2, Shield, SlidersHorizontal, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Kbd } from '@/components/ui/primitives';
import { AccountSettings, PreferencesSettings } from './AccountSettings';
import { WorkspaceSettings } from './WorkspaceSettings';
import { NotificationSettings, SecuritySettings } from './SecuritySettings';

const sections: Array<{ key: string; label: string; icon: LucideIcon }> = [
  { key: 'account', label: 'Account', icon: User },
  { key: 'workspace', label: 'Workspace', icon: Building2 },
  { key: 'security', label: 'Security', icon: Shield },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
];

export default function Settings() {
  const location = useLocation();
  const sectionKey = location.pathname.split('/')[2] || 'account';
  const current = sections.find((section) => section.key === sectionKey) ?? sections[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-brand">Workspace control</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-fg sm:text-2xl">Settings</h1>
          <p className="mt-1 text-[12.5px] text-muted">Tune your identity, workspace and security posture.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-positive" /> Saved automatically
          <Kbd className="ml-1">⌘ ,</Kbd>
        </div>
      </div>

      <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto border-y border-line py-1.5 no-scrollbar">
        {sections.map((section, index) => {
          const Icon = section.icon;
          const active = section.key === current.key;
          return (
            <Link
              key={section.key}
              to={`/settings/${section.key}`}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-w-max items-center gap-2 rounded-lg px-3 py-2 text-[11.5px] font-medium transition-colors',
                active ? 'bg-fg/[0.05] text-fg' : 'text-muted hover:bg-fg/[0.03] hover:text-fg',
              )}
            >
              <span className={cn('font-mono text-[9px]', active ? 'text-brand' : 'text-faint')}>{String(index + 1).padStart(2, '0')}</span>
              <Icon className="h-3.5 w-3.5" />
              {section.label}
            </Link>
          );
        })}
      </nav>

      <div className="mx-auto w-full max-w-5xl">
        {current.key === 'account' && <AccountSettings />}
        {current.key === 'workspace' && <WorkspaceSettings />}
        {current.key === 'security' && <SecuritySettings />}
        {current.key === 'notifications' && <NotificationSettings />}
        {current.key === 'preferences' && <PreferencesSettings />}
      </div>
    </div>
  );
}
