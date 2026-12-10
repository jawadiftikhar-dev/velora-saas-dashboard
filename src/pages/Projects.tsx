import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Archive,
  CalendarDays,
  Copy,
  FolderKanban,
  LayoutGrid,
  List,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Project } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, formatDate, uid, useLocalStorage } from '@/lib/utils';
import {
  AvatarGroup,
  Badge,
  Button,
  Card,
  Progress,
  SearchInput,
  Segmented,
  Select,
  StatusBadge,
} from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProjectModal } from '@/components/modals/EntityModals';
import { DataTable, type Column } from '@/components/ui/DataTable';

const statusFilters = ['all', 'active', 'on-hold', 'completed', 'archived'] as const;

export default function Projects() {
  const { state, addItem, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useLocalStorage<'grid' | 'list'>('velora-projects-view', 'grid');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<(typeof statusFilters)[number]>('all');
  const [sort, setSort] = useState('recent');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(null);
      setModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('new');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.projects
      .filter((project) => status === 'all' || project.status === status)
      .filter(
        (project) =>
          !q ||
          project.name.toLowerCase().includes(q) ||
          project.description.toLowerCase().includes(q) ||
          project.tags.some((tag) => tag.toLowerCase().includes(q)),
      )
      .sort((a, b) => {
        if (sort === 'progress') return b.progress - a.progress;
        if (sort === 'due') return a.dueDate.localeCompare(b.dueDate);
        if (sort === 'name') return a.name.localeCompare(b.name);
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [state.projects, query, status, sort]);

  const countFor = (key: (typeof statusFilters)[number]) =>
    key === 'all' ? state.projects.length : state.projects.filter((project) => project.status === key).length;

  const duplicate = (project: Project) => {
    addItem('projects', {
      ...project,
      id: uid('pr'),
      name: `${project.name} copy`,
      progress: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    toast({ title: 'Project duplicated', variant: 'success' });
  };

  const toggleArchive = (project: Project) => {
    const nextStatus = project.status === 'archived' ? 'active' : 'archived';
    updateItem('projects', project.id, { status: nextStatus });
    toast({ title: nextStatus === 'archived' ? 'Project archived' : 'Project restored', variant: 'success' });
  };

  const columns: Column<Project>[] = [
    {
      key: 'name',
      header: 'Project',
      sortable: true,
      sortValue: (row) => row.name,
      csvValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${row.color}1a`, color: row.color }}>
            <FolderKanban className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-fg">{row.name}</p>
            <p className="truncate text-[10.5px] text-faint">{row.tags.join(' · ') || 'No tags'}</p>
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'progress',
      header: 'Progress',
      sortable: true,
      sortValue: (row) => row.progress,
      render: (row) => (
        <div className="flex items-center gap-2">
          <Progress value={row.progress} color={row.color} className="w-20" />
          <span className="text-[11px] tabular-nums text-muted">{row.progress}%</span>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      render: (row) => {
        const owner = state.members.find((member) => member.id === row.ownerId);
        return <span className="text-[11.5px] text-muted">{owner?.name ?? 'Unassigned'}</span>;
      },
    },
    {
      key: 'dueDate',
      header: 'Target',
      sortable: true,
      sortValue: (row) => row.dueDate,
      render: (row) => <span className="whitespace-nowrap text-[11.5px] text-muted">{formatDate(row.dueDate, { month: 'short', day: 'numeric' })}</span>,
    },
    {
      key: 'budget',
      header: 'Budget',
      sortable: true,
      sortValue: (row) => row.budget,
      render: (row) => <span className="whitespace-nowrap text-[11.5px] tabular-nums text-muted">{currency(row.budget, true)}</span>,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description="Plan, track and ship the work your team cares about."
        actions={
          <>
            <Segmented
              value={view}
              ariaLabel="Project layout"
              onChange={(value) => setView(value as 'grid' | 'list')}
              options={[
                { value: 'grid', label: <LayoutGrid className="h-3.5 w-3.5" />, ariaLabel: 'Grid view' },
                { value: 'list', label: <List className="h-3.5 w-3.5" />, ariaLabel: 'List view' },
              ]}
            />
            <Button
              variant="primary"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              New project
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5 sm:flex">
          {statusFilters.map((key) => (
            <button
              key={key}
              onClick={() => setStatus(key)}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11.5px] font-medium capitalize transition-all',
                status === key ? 'bg-brand/10 text-brand' : 'text-muted hover:text-fg',
              )}
            >
              {key === 'all' ? 'All' : key.replace('-', ' ')}
              <span className="ml-1 text-[10px] opacity-60">{countFor(key)}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-1 items-center gap-2 sm:justify-end">
          <SearchInput value={query} onChange={setQuery} placeholder="Search projects…" className="w-full sm:max-w-[220px]" />
          <Select aria-label="Sort projects" wrapperClassName="w-[130px]" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="recent">Newest</option>
            <option value="progress">Progress</option>
            <option value="due">Due date</option>
            <option value="name">Name</option>
          </Select>
        </div>
      </div>

      {view === 'grid' ? (
        filtered.length === 0 ? (
          <Card>
            <EmptyState
              icon={<FolderKanban className="h-5 w-5" />}
              title="No projects found"
              description={query || status !== 'all' ? 'Try adjusting your search or filters.' : 'Create your first project to get your team moving.'}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    if (query || status !== 'all') {
                      setQuery('');
                      setStatus('all');
                    } else {
                      setEditing(null);
                      setModalOpen(true);
                    }
                  }}
                >
                  {query || status !== 'all' ? 'Clear filters' : 'New project'}
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => {
              const owner = state.members.find((member) => member.id === project.ownerId);
              const members = state.members.filter((member) => project.memberIds.includes(member.id));
              const projectTasks = state.tasks.filter((task) => task.projectId === project.id);
              const done = projectTasks.filter((task) => task.status === 'done').length;
              return (
                <Card
                  key={project.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => navigate(`/projects/${project.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') navigate(`/projects/${project.id}`);
                  }}
                  className="group relative cursor-pointer overflow-hidden p-4 transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-pop"
                >
                  <span className="absolute inset-x-0 top-0 h-0.5" style={{ backgroundColor: project.color }} />
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${project.color}1a`, color: project.color }}>
                        <FolderKanban className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-[13px] font-semibold text-fg">{project.name}</h2>
                        <p className="text-[10px] text-faint">{owner?.name}</p>
                      </div>
                    </div>
                    <div onClick={(event) => event.stopPropagation()}>
                      <Dropdown
                        width="w-44"
                        trigger={
                          <button aria-label={`Actions for ${project.name}`} className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        }
                      >
                        <MenuItem icon={<FolderKanban className="h-3.5 w-3.5" />} onClick={() => navigate(`/projects/${project.id}`)}>Open project</MenuItem>
                        <MenuItem icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => { setEditing(project); setModalOpen(true); }}>Edit</MenuItem>
                        <MenuItem icon={<Copy className="h-3.5 w-3.5" />} onClick={() => duplicate(project)}>Duplicate</MenuItem>
                        <MenuItem icon={<Archive className="h-3.5 w-3.5" />} onClick={() => toggleArchive(project)}>
                          {project.status === 'archived' ? 'Restore' : 'Archive'}
                        </MenuItem>
                        <MenuSeparator />
                        <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(project)}>Delete</MenuItem>
                      </Dropdown>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 min-h-[32px] text-[11.5px] leading-relaxed text-muted">{project.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={project.status} />
                    {project.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="outline">{tag}</Badge>
                    ))}
                  </div>
                  <div className="mt-3.5">
                    <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                      <span className="text-muted">{done}/{projectTasks.length} tasks complete</span>
                      <span className="font-semibold text-fg">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} color={project.color} />
                  </div>
                  <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3">
                    <AvatarGroup people={members} max={3} />
                    <span className="flex items-center gap-1 text-[10.5px] text-muted">
                      <CalendarDays className="h-3 w-3" />
                      {formatDate(project.dueDate, { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        )
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          pageSize={8}
          searchKeys={['name', 'description', (row) => row.tags.join(' ')]}
          searchPlaceholder="Search projects…"
          csvName="velora-projects.csv"
          onRowClick={(row) => navigate(`/projects/${row.id}`)}
          emptyTitle="No projects found"
          emptyDescription="Try another search or create a new project."
          emptyAction={<Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>New project</Button>}
        />
      )}

      <ProjectModal open={modalOpen} onClose={() => setModalOpen(false)} project={editing} />
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('projects', deleteTarget.id);
          toast({ title: 'Project deleted', description: deleteTarget.name, variant: 'success' });
        }}
        title="Delete project"
        description={`“${deleteTarget?.name}” and its project page will be removed. This cannot be undone.`}
        confirmLabel="Delete project"
      />
    </div>
  );
}
