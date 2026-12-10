import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Columns3,
  List,
  Plus,
  Trash2,
} from 'lucide-react';
import type { Task, TaskStatus } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, formatDate, timeAgo, useLocalStorage } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  PriorityBadge,
  SearchInput,
  Segmented,
  Select,
  StatusBadge,
} from '@/components/ui/primitives';
import { ConfirmDialog, Drawer, Modal } from '@/components/ui/overlays';
import { PageHeader } from '@/components/ui/PageHeader';
import { TaskModal } from '@/components/modals/EntityModals';
import { KanbanBoard } from '@/components/ui/KanbanBoard';
import { DataTable, type Column } from '@/components/ui/DataTable';

const priorityColors: Record<string, string> = {
  low: '#94a3b8',
  medium: '#0ea5e9',
  high: '#f59e0b',
  urgent: '#ef4444',
};

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function Tasks() {
  const { state, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [view, setView] = useLocalStorage<'board' | 'list' | 'calendar'>('velora-tasks-view', 'board');
  const [query, setQuery] = useState('');
  const [assignee, setAssignee] = useState('all');
  const [priority, setPriority] = useState('all');
  const [project, setProject] = useState('all');
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [defaultStatus, setDefaultStatus] = useState<TaskStatus>('todo');
  const [defaultDate, setDefaultDate] = useState<string | undefined>();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  useEffect(() => {
    const taskId = searchParams.get('task');
    const projectId = searchParams.get('project');
    if (taskId) setSelectedTaskId(taskId);
    if (projectId) setProject(projectId);
    if (taskId || projectId) {
      const next = new URLSearchParams(searchParams);
      next.delete('task');
      next.delete('project');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.tasks.filter(
      (task) =>
        (assignee === 'all' || task.assigneeId === assignee) &&
        (priority === 'all' || task.priority === priority) &&
        (project === 'all' || task.projectId === project) &&
        (!q || task.title.toLowerCase().includes(q) || task.labels.some((label) => label.toLowerCase().includes(q))),
    );
  }, [state.tasks, query, assignee, priority, project]);

  const selectedTask = state.tasks.find((task) => task.id === selectedTaskId) ?? null;
  const openCount = state.tasks.filter((task) => task.status !== 'done').length;
  const activeFilters = query || assignee !== 'all' || priority !== 'all' || project !== 'all';

  const clearFilters = () => {
    setQuery('');
    setAssignee('all');
    setPriority('all');
    setProject('all');
  };

  const openNewTask = (options?: { status?: TaskStatus; date?: string }) => {
    setDefaultStatus(options?.status ?? 'todo');
    setDefaultDate(options?.date);
    setTaskModalOpen(true);
  };

  const calendarDays = useMemo(() => {
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const offset = start.getDay();
    const total = Math.ceil((offset + end.getDate()) / 7) * 7;
    return Array.from({ length: total }, (_, index) => {
      const date = new Date(month.getFullYear(), month.getMonth(), index - offset + 1);
      return { date, key: dateKey(date), current: date.getMonth() === month.getMonth() };
    });
  }, [month]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, Task[]> = {};
    filtered.forEach((task) => {
      (map[task.dueDate] ??= []).push(task);
    });
    return map;
  }, [filtered]);

  const dayTasks = selectedDay ? tasksByDate[selectedDay] ?? [] : [];

  const columns: Column<Task>[] = [
    {
      key: 'title',
      header: 'Task',
      sortable: true,
      sortValue: (row) => row.title,
      csvValue: (row) => row.title,
      render: (row) => (
        <div className="min-w-0">
          <p className={cn('truncate text-[12.5px] font-medium', row.status === 'done' ? 'text-muted line-through' : 'text-fg')}>{row.title}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {row.labels.slice(0, 2).map((label) => (
              <span key={label} className="rounded bg-fg/[0.05] px-1.5 py-0.5 text-[9.5px] text-muted">{label}</span>
            ))}
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', sortable: true, sortValue: (row) => row.status, render: (row) => <StatusBadge status={row.status} /> },
    { key: 'priority', header: 'Priority', sortable: true, sortValue: (row) => row.priority, render: (row) => <PriorityBadge priority={row.priority} /> },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (row) => {
        const member = state.members.find((entry) => entry.id === row.assigneeId);
        return (
          <span className="flex items-center gap-1.5">
            {member && <Avatar name={member.name} color={member.avatarColor} size="xs" />}
            <span className="text-[11px] text-muted">{member?.name ?? 'Unassigned'}</span>
          </span>
        );
      },
    },
    {
      key: 'project',
      header: 'Project',
      render: (row) => {
        const entry = state.projects.find((item) => item.id === row.projectId);
        return (
          <span className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: entry?.color ?? '#94a3b8' }} />
            <span className="max-w-[120px] truncate">{entry?.name ?? 'No project'}</span>
          </span>
        );
      },
    },
    {
      key: 'dueDate',
      header: 'Due',
      sortable: true,
      sortValue: (row) => row.dueDate,
      render: (row) => {
        const overdue = row.status !== 'done' && row.dueDate < new Date().toISOString().slice(0, 10);
        return <span className={cn('whitespace-nowrap text-[11px]', overdue ? 'font-medium text-negative' : 'text-muted')}>{formatDate(row.dueDate, { month: 'short', day: 'numeric' })}</span>;
      },
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tasks"
        description={`${openCount} open tasks across ${state.projects.length} projects. Drag cards to update their status.`}
        actions={
          <Button variant="primary" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => openNewTask()}>
            New task
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={query} onChange={setQuery} placeholder="Search tasks…" className="w-full sm:w-52" />
        <Select aria-label="Filter by assignee" wrapperClassName="w-[145px]" value={assignee} onChange={(event) => setAssignee(event.target.value)}>
          <option value="all">All assignees</option>
          {state.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
        </Select>
        <Select aria-label="Filter by priority" wrapperClassName="w-[128px]" value={priority} onChange={(event) => setPriority(event.target.value)}>
          <option value="all">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </Select>
        <Select aria-label="Filter by project" wrapperClassName="w-[155px]" value={project} onChange={(event) => setProject(event.target.value)}>
          <option value="all">All projects</option>
          {state.projects.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
        </Select>
        {activeFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-[11px] text-muted sm:block">{filtered.length} tasks</span>
          <Segmented
            value={view}
            ariaLabel="Task view"
            onChange={(value) => setView(value as 'board' | 'list' | 'calendar')}
            options={[
              { value: 'board', label: <><Columns3 className="h-3.5 w-3.5" /><span className="hidden sm:inline">Board</span></>, ariaLabel: 'Board view' },
              { value: 'list', label: <><List className="h-3.5 w-3.5" /><span className="hidden sm:inline">List</span></>, ariaLabel: 'List view' },
              { value: 'calendar', label: <><CalendarDays className="h-3.5 w-3.5" /><span className="hidden sm:inline">Calendar</span></>, ariaLabel: 'Calendar view' },
            ]}
          />
        </div>
      </div>

      {view === 'board' && (
        <KanbanBoard
          tasks={filtered}
          members={state.members}
          projects={state.projects}
          onMove={(taskId, status) => {
            updateItem('tasks', taskId, { status });
            toast({ title: 'Task moved', description: `Now in ${status.replace('-', ' ')}.`, variant: 'success', duration: 2000 });
          }}
          onOpen={(task) => setSelectedTaskId(task.id)}
          onAdd={(status) => openNewTask({ status })}
        />
      )}

      {view === 'list' && (
        <DataTable
          data={filtered}
          columns={columns}
          pageSize={10}
          hideSearch
          selectable
          csvName="velora-tasks.csv"
          onRowClick={(task) => setSelectedTaskId(task.id)}
          emptyTitle="No tasks match your filters"
          emptyDescription="Adjust the filters or create a new task."
          emptyAction={<Button variant="primary" size="sm" onClick={() => openNewTask()}>New task</Button>}
          bulkActions={(selected, clear) => (
            <>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  selected.forEach((task) => updateItem('tasks', task.id, { status: 'done' }));
                  toast({ title: `${selected.length} tasks completed`, variant: 'success' });
                  clear();
                }}
              >
                Mark done
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  selected.forEach((task) => removeItem('tasks', task.id));
                  toast({ title: `${selected.length} tasks deleted`, variant: 'success' });
                  clear();
                }}
              >
                Delete
              </Button>
            </>
          )}
        />
      )}

      {view === 'calendar' && (
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h2 className="min-w-[140px] text-center text-[13px] font-semibold text-fg">
                {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h2>
              <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-[10.5px] text-faint sm:block">Click a day to add a task</span>
              <Button variant="secondary" size="sm" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>
                Today
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-7 border-b border-line bg-bg/50">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-faint">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {calendarDays.map((day) => {
                  const tasks = tasksByDate[day.key] ?? [];
                  const isToday = day.key === dateKey(new Date());
                  return (
                    <div
                      key={day.key}
                      role="button"
                      tabIndex={0}
                      onClick={() => openNewTask({ date: day.key })}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') openNewTask({ date: day.key });
                      }}
                      className={cn(
                        'min-h-[112px] cursor-pointer border-b border-r border-line p-1.5 transition-colors [&:nth-child(7n)]:border-r-0 hover:bg-fg/[0.02]',
                        !day.current && 'bg-bg/50',
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded-full text-[10.5px] font-medium',
                            isToday ? 'bg-brand text-white' : day.current ? 'text-fg' : 'text-faint',
                          )}
                        >
                          {day.date.getDate()}
                        </span>
                        {tasks.length > 0 && <span className="text-[9px] text-faint">{tasks.length}</span>}
                      </div>
                      <div className="mt-1 space-y-1">
                        {tasks.slice(0, 2).map((task) => (
                          <button
                            key={task.id}
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedTaskId(task.id);
                            }}
                            className="flex w-full items-center gap-1 rounded border border-line bg-surface px-1.5 py-0.5 text-left text-[9.5px] text-fg shadow-sm transition-colors hover:border-brand/40"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: priorityColors[task.priority] }} />
                            <span className="truncate">{task.title}</span>
                          </button>
                        ))}
                        {tasks.length > 2 && (
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedDay(day.key);
                            }}
                            className="px-1 text-[9px] font-medium text-brand hover:underline"
                          >
                            +{tasks.length - 2} more
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      )}

      <TaskModal open={taskModalOpen} onClose={() => setTaskModalOpen(false)} defaultStatus={defaultStatus} defaultDate={defaultDate} />

      <Drawer
        open={!!selectedTask}
        onClose={() => setSelectedTaskId(null)}
        title={selectedTask?.title}
        description={selectedTask ? `Created ${timeAgo(selectedTask.createdAt)}` : undefined}
        footer={
          selectedTask ? (
            <>
              <Button
                variant="ghost"
                className="mr-auto text-negative hover:bg-negative/10 hover:text-negative"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                onClick={() => setDeleteTarget(selectedTask)}
              >
                Delete
              </Button>
              <Button variant="secondary" onClick={() => setSelectedTaskId(null)}>Close</Button>
              <Button
                variant="primary"
                onClick={() => {
                  updateItem('tasks', selectedTask.id, { status: selectedTask.status === 'done' ? 'in-progress' : 'done' });
                  toast({ title: selectedTask.status === 'done' ? 'Task reopened' : 'Task completed', variant: 'success' });
                }}
              >
                {selectedTask.status === 'done' ? 'Reopen task' : 'Mark complete'}
              </Button>
            </>
          ) : undefined
        }
      >
        {selectedTask && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selectedTask.status} />
              <PriorityBadge priority={selectedTask.priority} />
              {selectedTask.labels.map((label) => <Badge key={label} variant="outline">{label}</Badge>)}
            </div>

            <p className="text-[12.5px] leading-relaxed text-muted">{selectedTask.description || 'No description was added to this task yet.'}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-fg">Status</label>
                <Select value={selectedTask.status} onChange={(event) => updateItem('tasks', selectedTask.id, { status: event.target.value as TaskStatus })}>
                  <option value="backlog">Backlog</option>
                  <option value="todo">To do</option>
                  <option value="in-progress">In progress</option>
                  <option value="review">In review</option>
                  <option value="done">Done</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-fg">Priority</label>
                <Select value={selectedTask.priority} onChange={(event) => updateItem('tasks', selectedTask.id, { priority: event.target.value as Task['priority'] })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-fg">Assignee</label>
                <Select value={selectedTask.assigneeId} onChange={(event) => updateItem('tasks', selectedTask.id, { assigneeId: event.target.value })}>
                  {state.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-fg">Project</label>
                <Select value={selectedTask.projectId} onChange={(event) => updateItem('tasks', selectedTask.id, { projectId: event.target.value })}>
                  {state.projects.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
                </Select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[11px] font-medium text-fg">Due date</label>
                <input
                  type="date"
                  value={selectedTask.dueDate}
                  onChange={(event) => updateItem('tasks', selectedTask.id, { dueDate: event.target.value })}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-3 text-[13px] text-fg outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </div>

            <div className="rounded-lg border border-line bg-bg/50 p-3 text-[11px]">
              <div className="flex items-center justify-between py-0.5">
                <span className="text-muted">Task ID</span>
                <span className="font-mono text-[10px] text-fg">{selectedTask.id}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-muted">Created</span>
                <span className="text-fg">{formatDate(selectedTask.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <span className="text-muted">Assignee</span>
                <span className="flex items-center gap-1.5 text-fg">
                  <Avatar name={state.members.find((member) => member.id === selectedTask.assigneeId)?.name ?? 'Unassigned'} color={state.members.find((member) => member.id === selectedTask.assigneeId)?.avatarColor} size="xs" />
                  {state.members.find((member) => member.id === selectedTask.assigneeId)?.name ?? 'Unassigned'}
                </span>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          removeItem('tasks', deleteTarget.id);
          if (selectedTaskId === deleteTarget.id) setSelectedTaskId(null);
          toast({ title: 'Task deleted', description: deleteTarget.title, variant: 'success' });
        }}
        title="Delete task"
        description={`“${deleteTarget?.title}” will be removed from its project. This cannot be undone.`}
        confirmLabel="Delete task"
      />

      <Modal
        open={!!selectedDay}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? formatDate(selectedDay, { weekday: 'long', month: 'long', day: 'numeric' }) : ''}
        description={`${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'} due`}
        size="sm"
      >
        <div className="space-y-1.5">
          {dayTasks.map((task) => (
            <button
              key={task.id}
              onClick={() => {
                setSelectedTaskId(task.id);
                setSelectedDay(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg border border-line px-3 py-2 text-left transition-colors hover:border-brand/40 hover:bg-brand/[0.03]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: priorityColors[task.priority] }} />
              <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-fg">{task.title}</span>
              <StatusBadge status={task.status} />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
