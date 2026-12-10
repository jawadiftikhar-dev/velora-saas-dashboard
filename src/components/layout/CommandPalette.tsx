import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, CornerDownLeft, FolderKanban, ListChecks, Moon, Plus, Search, Sun, UserPlus, Users } from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { cn } from '@/lib/utils';
import { Kbd } from '@/components/ui/primitives';
import { allNavItems } from './navigation';

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  keywords?: string;
  icon: ReactNode;
  action: () => void;
}

interface CommandGroup {
  label: string;
  items: CommandItem[];
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, theme, toggleTheme } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const groups = useMemo<CommandGroup[]>(() => {
    const go = (path: string) => () => {
      navigate(path);
      onClose();
    };

    const pages: CommandGroup = {
      label: 'Pages',
      items: allNavItems.map((item) => {
        const Icon = item.icon;
        return {
          id: `page-${item.to}`,
          label: item.label,
          hint: 'Navigate',
          icon: <Icon className="h-4 w-4" />,
          keywords: 'page go open navigate',
          action: go(item.to),
        };
      }),
    };

    const actions: CommandGroup = {
      label: 'Actions',
      items: [
        {
          id: 'action-theme',
          label: `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`,
          hint: 'Appearance',
          icon: theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
          keywords: 'theme dark light appearance toggle',
          action: () => {
            toggleTheme();
            onClose();
          },
        },
        {
          id: 'action-new-project',
          label: 'Create a new project',
          hint: 'Projects',
          icon: <Plus className="h-4 w-4" />,
          keywords: 'new create project',
          action: go('/projects?new=1'),
        },
        {
          id: 'action-invite',
          label: 'Invite a teammate',
          hint: 'Team',
          icon: <UserPlus className="h-4 w-4" />,
          keywords: 'invite member team person',
          action: go('/team?invite=1'),
        },
      ],
    };

    const entityGroups: CommandGroup[] = [
      {
        label: 'Projects',
        items: state.projects.map((project) => ({
          id: `project-${project.id}`,
          label: project.name,
          hint: project.status,
          icon: <FolderKanban className="h-4 w-4" />,
          keywords: `${project.description} ${project.tags.join(' ')}`,
          action: go(`/projects/${project.id}`),
        })),
      },
      {
        label: 'Tasks',
        items: state.tasks.map((task) => ({
          id: `task-${task.id}`,
          label: task.title,
          hint: task.status,
          icon: <ListChecks className="h-4 w-4" />,
          keywords: `${task.description} ${task.labels.join(' ')}`,
          action: go(`/tasks?task=${task.id}`),
        })),
      },
      {
        label: 'Customers',
        items: state.customers.map((customer) => ({
          id: `customer-${customer.id}`,
          label: customer.name,
          hint: customer.company,
          icon: <Users className="h-4 w-4" />,
          keywords: `${customer.email} ${customer.company} ${customer.plan}`,
          action: go(`/customers/${customer.id}`),
        })),
      },
    ];

    const q = query.trim().toLowerCase();
    const filter = (group: CommandGroup): CommandGroup => ({
      ...group,
      items: group.items.filter((item) => `${item.label} ${item.hint ?? ''} ${item.keywords ?? ''} ${group.label}`.toLowerCase().includes(q)),
    });

    if (!q) return [pages, actions].map(filter).filter((group) => group.items.length);
    return [...[pages, actions], ...entityGroups]
      .map(filter)
      .map((group) => ({ ...group, items: group.items.slice(0, group.label === 'Pages' || group.label === 'Actions' ? 6 : 4) }))
      .filter((group) => group.items.length);
  }, [query, state, theme, navigate, onClose, toggleTheme]);

  const flat = groups.flatMap((group) => group.items);
  const safeIndex = Math.min(activeIndex, Math.max(flat.length - 1, 0));

  useEffect(() => {
    document.getElementById(`palette-item-${safeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [safeIndex]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  let runningIndex = 0;
  const indexedGroups = groups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, index: runningIndex++ })),
  }));

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh] sm:pt-[14vh]">
      <div className="absolute inset-0 animate-fade-in bg-black/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-xl animate-scale-in overflow-hidden rounded-xl border border-line bg-elevated shadow-pop"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-3.5">
          <Search className="h-4 w-4 shrink-0 text-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActiveIndex((safeIndex + 1) % Math.max(flat.length, 1));
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveIndex((safeIndex - 1 + flat.length) % Math.max(flat.length, 1));
              } else if (event.key === 'Enter') {
                event.preventDefault();
                flat[safeIndex]?.action();
              }
            }}
            placeholder="Search pages, projects, tasks, customers…"
            aria-label="Command palette search"
            className="h-11 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-faint"
          />
          <Kbd>esc</Kbd>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-1.5 scrollbar-thin">
          {indexedGroups.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <Search className="mb-2 h-5 w-5 text-faint" />
              <p className="text-[13px] font-medium text-fg">No results for “{query}”</p>
              <p className="mt-0.5 text-xs text-muted">Try a project name, page or customer.</p>
            </div>
          ) : (
            indexedGroups.map((group) => (
              <div key={group.label} className="mb-1">
                <p className="px-2.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-faint">{group.label}</p>
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    id={`palette-item-${item.index}`}
                    onClick={item.action}
                    onMouseEnter={() => setActiveIndex(item.index)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors',
                      safeIndex === item.index ? 'bg-brand/10 text-brand' : 'text-fg hover:bg-fg/[0.04]',
                    )}
                  >
                    <span className={cn('shrink-0', safeIndex === item.index ? 'text-brand' : 'text-muted')}>{item.icon}</span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{item.label}</span>
                    {item.hint && (
                      <span className="hidden shrink-0 text-[10px] capitalize text-faint sm:block">{item.hint.replace(/-/g, ' ')}</span>
                    )}
                    <CornerDownLeft className={cn('h-3 w-3 shrink-0 text-faint', safeIndex === item.index ? 'opacity-100' : 'opacity-0')} />
                  </button>
                ))}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-bg/50 px-3 py-2 text-[10px] text-muted">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1"><Kbd><ArrowUp className="h-2.5 w-2.5" /></Kbd><Kbd><ArrowDown className="h-2.5 w-2.5" /></Kbd> navigate</span>
            <span className="flex items-center gap-1"><Kbd><CornerDownLeft className="h-2.5 w-2.5" /></Kbd> open</span>
            <span className="flex items-center gap-1"><Kbd>esc</Kbd> close</span>
          </div>
          <span className="font-medium text-faint">Velora</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
