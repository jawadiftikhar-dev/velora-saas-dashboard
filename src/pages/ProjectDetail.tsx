import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  DollarSign,
  FolderKanban,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, currency, formatDate, timeAgo } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  PriorityBadge,
  Progress,
  Select,
  StatusBadge,
  Tabs,
} from '@/components/ui/primitives';
import { ConfirmDialog, Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { ProjectModal, TaskModal } from '@/components/modals/EntityModals';
import type { TaskStatus } from '@/types';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [tab, setTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  const project = state.projects.find((entry) => entry.id === id);
  const tasks = useMemo(() => state.tasks.filter((task) => task.projectId === id), [state.tasks, id]);

  if (!project) {
    return (
      <div className="space-y-5">
        <PageHeader title="Project not found" description="This project may have been deleted or the link is incorrect." backTo="/projects" backLabel="Projects" />
        <Card>
          <EmptyState
            icon={<FolderKanban className="h-5 w-5" />}
            title="We couldn’t find that project"
            description="It might have been removed. Head back to the project list to keep exploring."
            action={<Button variant="primary" size="sm" onClick={() => navigate('/projects')}>Back to projects</Button>}
          />
        </Card>
      </div>
    );
  }

  const owner = state.members.find((member) => member.id === project.ownerId);
  const members = state.members.filter((member) => project.memberIds.includes(member.id));
  const doneTasks = tasks.filter((task) => task.status === 'done').length;
  const budgetUsed = project.budget ? Math.round((project.spent / project.budget) * 100) : 0;
  const daysLeft = Math.ceil((new Date(project.dueDate).getTime() - Date.now()) / 86_400_000);

  const milestones = [
    { label: 'Discovery & scope', threshold: 0 },
    { label: 'Design system', threshold: 25 },
    { label: 'Core build', threshold: 55 },
    { label: 'QA & hardening', threshold: 80 },
    { label: 'Launch', threshold: 100 },
  ].map((milestone) => ({
    ...milestone,
    done: project.progress >= milestone.threshold + (milestone.threshold === 0 ? 1 : 0),
  }));
  const activeMilestone = milestones.find((milestone) => !milestone.done)?.label;

  const budgetSplit = [
    { label: 'Engineering', pct: 48, color: '#6d5ef2' },
    { label: 'Design', pct: 22, color: '#ec4899' },
    { label: 'Infrastructure', pct: 18, color: '#0ea5e9' },
    { label: 'Operations', pct: 12, color: '#f59e0b' },
  ].map((entry) => ({ ...entry, amount: Math.round((project.spent * entry.pct) / 100) }));

  const activity = [
    {
      id: 'created',
      title: 'Project created',
      description: `${owner?.name ?? 'A teammate'} set up the project and invited collaborators.`,
      timestamp: project.createdAt,
      tone: 'brand' as const,
    },
    ...tasks.map((task) => ({
      id: `task-${task.id}`,
      title: task.status === 'done' ? 'Task completed' : 'Task created',
      description: task.title,
      timestamp: task.createdAt,
      tone: task.status === 'done' ? ('positive' as const) : ('neutral' as const),
    })),
    {
      id: 'sync',
      title: 'Progress updated',
      description: `Project is now ${project.progress}% complete with ${doneTasks} of ${tasks.length} tasks done.`,
      timestamp: new Date(Date.now() - 3_600_000 * 5).toISOString(),
      tone: 'neutral' as const,
    },
  ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-5">
      <PageHeader
        backTo="/projects"
        backLabel="Projects"
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
            {project.tags.join(' · ') || 'Project'}
          </span>
        }
        title={
          <span className="flex flex-wrap items-center gap-2.5">
            {project.name}
            <StatusBadge status={project.status} />
          </span>
        }
        description={project.description}
        actions={
          <>
            <Button variant="secondary" leftIcon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setEditOpen(true)}>
              Edit project
            </Button>
            <Dropdown
              width="w-44"
              trigger={
                <Button variant="secondary" size="icon" aria-label="Project actions">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              }
            >
              <MenuItem
                icon={<Archive className="h-3.5 w-3.5" />}
                onClick={() => {
                  updateItem('projects', project.id, { status: project.status === 'archived' ? 'active' : 'archived' });
                  toast({ title: project.status === 'archived' ? 'Project restored' : 'Project archived', variant: 'success' });
                }}
              >
                {project.status === 'archived' ? 'Restore project' : 'Archive project'}
              </MenuItem>
              <MenuSeparator />
              <MenuItem danger icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteOpen(true)}>
                Delete project
              </MenuItem>
            </Dropdown>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" /> Owned by {owner?.name}</span>
        <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> Target {formatDate(project.dueDate)}</span>
        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> Created {formatDate(project.createdAt)}</span>
        <PriorityBadge priority={project.priority} />
        {project.tags.map((tag) => <Badge key={tag} variant="outline">{tag}</Badge>)}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">Progress</p>
            <CheckCircle2 className="h-3.5 w-3.5 text-faint" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-fg">{project.progress}%</p>
          <Progress value={project.progress} color={project.color} className="mt-2" />
          <p className="mt-1.5 text-[10.5px] text-faint">{doneTasks} of {tasks.length} tasks complete</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">Budget</p>
            <Wallet className="h-3.5 w-3.5 text-faint" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-fg">{currency(project.spent, true)}</p>
          <Progress value={budgetUsed} color={budgetUsed > 90 ? '#ef4444' : '#10b981'} className="mt-2" />
          <p className="mt-1.5 text-[10.5px] text-faint">{budgetUsed}% of {currency(project.budget)} budget</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">Timeline</p>
            <CalendarDays className="h-3.5 w-3.5 text-faint" />
          </div>
          <p className="mt-1.5 text-xl font-semibold text-fg">{formatDate(project.dueDate, { month: 'short', day: 'numeric' })}</p>
          <p className={cn('mt-2 text-[10.5px] font-medium', daysLeft < 0 ? 'text-negative' : daysLeft < 14 ? 'text-warning' : 'text-positive')}>
            {daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} days` : daysLeft === 0 ? 'Due today' : `${daysLeft} days remaining`}
          </p>
          <p className="mt-1 text-[10.5px] text-faint">Target delivery date</p>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium uppercase tracking-wide text-muted">Team</p>
            <Users className="h-3.5 w-3.5 text-faint" />
          </div>
          <div className="mt-2 flex -space-x-2">
            {members.slice(0, 5).map((member) => (
              <Avatar key={member.id} name={member.name} color={member.avatarColor} size="md" className="ring-2 ring-surface" />
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-faint">{members.length} collaborators on this project</p>
        </Card>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'overview', label: 'Overview' },
          { value: 'tasks', label: 'Tasks', count: tasks.length },
          { value: 'activity', label: 'Activity' },
        ]}
      />

      {tab === 'overview' && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader title="About this project" description="Scope, ownership and delivery details" />
            <div className="p-4">
              <p className="text-[12.5px] leading-relaxed text-muted">{project.description}</p>
              <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-faint">Owner</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Avatar name={owner?.name ?? 'Unassigned'} color={owner?.avatarColor} size="sm" />
                    <div>
                      <p className="text-[12px] font-medium text-fg">{owner?.name ?? 'Unassigned'}</p>
                      <p className="text-[10px] text-muted">{owner?.department}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-faint">Status</p>
                  <div className="mt-2"><StatusBadge status={project.status} /></div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-faint">Priority</p>
                  <div className="mt-2"><PriorityBadge priority={project.priority} /></div>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wide text-faint">Target date</p>
                  <p className="mt-1.5 text-[12px] font-medium text-fg">{formatDate(project.dueDate, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Milestones" description={activeMilestone ? `Next: ${activeMilestone}` : 'All milestones reached'} />
            <div className="space-y-1 p-3">
              {milestones.map((milestone, index) => (
                <div key={milestone.label} className="relative flex items-start gap-2.5 rounded-lg px-1.5 py-2">
                  {index < milestones.length - 1 && <span className="absolute left-[13px] top-7 h-[calc(100%-8px)] w-px bg-line" />}
                  {milestone.done ? (
                    <CheckCircle2 className="relative z-10 mt-0.5 h-4 w-4 shrink-0 text-positive" />
                  ) : (
                    <Circle className={cn('relative z-10 mt-0.5 h-4 w-4 shrink-0', milestone.label === activeMilestone ? 'text-brand' : 'text-faint')} />
                  )}
                  <div className="min-w-0">
                    <p className={cn('text-[11.5px] font-medium', milestone.done ? 'text-muted line-through' : 'text-fg')}>{milestone.label}</p>
                    <p className="text-[10px] text-faint">{milestone.done ? 'Completed' : milestone.label === activeMilestone ? 'In progress' : 'Upcoming'}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Team" description={`${members.length} collaborators`} />
            <div className="divide-y divide-line">
              {members.map((member) => (
                <div key={member.id} className="flex items-center gap-2.5 px-4 py-2.5">
                  <Avatar name={member.name} color={member.avatarColor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-fg">{member.name}</p>
                    <p className="truncate text-[10px] text-muted">{member.department} · {member.role}</p>
                  </div>
                  <span className={cn('h-1.5 w-1.5 rounded-full', member.status === 'active' ? 'bg-positive' : 'bg-warning')} title={member.status} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader
              title="Budget allocation"
              description="Where spend has gone so far"
              action={<Badge variant="outline">{currency(project.spent)} spent</Badge>}
            />
            <div className="p-4">
              <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {budgetSplit.map((entry) => (
                  <div key={entry.label}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1.5 text-muted"><span className="h-2 w-2 rounded-[3px]" style={{ backgroundColor: entry.color }} />{entry.label}</span>
                      <span className="font-medium tabular-nums text-fg">{currency(entry.amount)}</span>
                    </div>
                    <Progress value={entry.pct} color={entry.color} className="mt-1.5" />
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-lg border border-line bg-bg/50 px-3 py-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-muted"><DollarSign className="h-3 w-3" /> Remaining budget</span>
                <span className="font-semibold text-fg">{currency(Math.max(project.budget - project.spent, 0))}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {tab === 'tasks' && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
            <div>
              <h3 className="text-[13px] font-semibold text-fg">Project tasks</h3>
              <p className="text-[11px] text-muted">{doneTasks} completed · {tasks.length - doneTasks} remaining</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => navigate(`/tasks?project=${project.id}`)}>Open in Tasks</Button>
              <Button variant="primary" size="sm" leftIcon={<Plus className="h-3 w-3" />} onClick={() => setTaskOpen(true)}>New task</Button>
            </div>
          </div>
          {tasks.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="No tasks yet"
              description="Break this project into small, trackable pieces of work."
              action={<Button variant="primary" size="sm" onClick={() => setTaskOpen(true)}>Create the first task</Button>}
            />
          ) : (
            <div className="divide-y divide-line">
              {tasks.map((task) => {
                const assignee = state.members.find((member) => member.id === task.assigneeId);
                return (
                  <div key={task.id} className="flex flex-wrap items-center gap-2.5 px-4 py-2.5">
                    <button
                      onClick={() => updateItem('tasks', task.id, { status: task.status === 'done' ? 'todo' : 'done' })}
                      aria-label={task.status === 'done' ? 'Reopen task' : 'Complete task'}
                      className={cn('shrink-0 transition-colors', task.status === 'done' ? 'text-positive' : 'text-faint hover:text-positive')}
                    >
                      {task.status === 'done' ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
                    </button>
                    <Link
                      to={`/tasks?task=${task.id}`}
                      className={cn('min-w-0 flex-1 truncate text-[12px] font-medium hover:text-brand', task.status === 'done' ? 'text-muted line-through' : 'text-fg')}
                    >
                      {task.title}
                    </Link>
                    <PriorityBadge priority={task.priority} />
                    <span className="hidden items-center gap-1 text-[10.5px] text-muted sm:flex">
                      <CalendarDays className="h-3 w-3" /> {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
                    </span>
                    {assignee && <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />}
                    <Select
                      aria-label={`Status for ${task.title}`}
                      wrapperClassName="w-[124px]"
                      className="h-7 text-[11px]"
                      value={task.status}
                      onChange={(event) => updateItem('tasks', task.id, { status: event.target.value as TaskStatus })}
                    >
                      <option value="backlog">Backlog</option>
                      <option value="todo">To do</option>
                      <option value="in-progress">In progress</option>
                      <option value="review">In review</option>
                      <option value="done">Done</option>
                    </Select>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}

      {tab === 'activity' && (
        <Card>
          <CardHeader title="Activity" description="A timeline of everything that happened in this project" />
          <div className="p-4">
            <div className="space-y-0">
              {activity.map((item, index) => (
                <div key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < activity.length - 1 && <span className="absolute left-[13px] top-7 h-full w-px bg-line" />}
                  <span
                    className={cn(
                      'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                      item.tone === 'positive'
                        ? 'border-positive/30 bg-positive/10 text-positive'
                        : item.tone === 'brand'
                          ? 'border-brand/30 bg-brand/10 text-brand'
                          : 'border-line bg-bg text-muted',
                    )}
                  >
                    {item.tone === 'positive' ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.tone === 'brand' ? <FolderKanban className="h-3.5 w-3.5" /> : <Clock className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[12px] font-medium text-fg">{item.title}</p>
                      <span className="text-[10px] text-faint">{timeAgo(item.timestamp)}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <ProjectModal open={editOpen} onClose={() => setEditOpen(false)} project={project} />
      <TaskModal open={taskOpen} onClose={() => setTaskOpen(false)} defaultProjectId={project.id} />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={() => {
          removeItem('projects', project.id);
          toast({ title: 'Project deleted', description: project.name, variant: 'success' });
          navigate('/projects');
        }}
        title="Delete project"
        description={`“${project.name}” will be permanently removed. Tasks referencing it stay in your workspace.`}
        confirmLabel="Delete project"
      />
    </div>
  );
}
