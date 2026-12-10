import { useState } from 'react';
import { CalendarDays, GripVertical, Plus } from 'lucide-react';
import type { Member, Priority, Project, Task, TaskStatus } from '@/types';
import { cn, formatDate } from '@/lib/utils';
import { Avatar, PriorityBadge } from './primitives';

const columns: Array<{ id: TaskStatus; label: string; color: string }> = [
  { id: 'backlog', label: 'Backlog', color: '#64748b' },
  { id: 'todo', label: 'To do', color: '#0ea5e9' },
  { id: 'in-progress', label: 'In progress', color: 'rgb(var(--brand))' },
  { id: 'review', label: 'In review', color: '#f59e0b' },
  { id: 'done', label: 'Done', color: '#10b981' },
];

export const priorityOrder: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

export function KanbanBoard({
  tasks,
  members,
  projects,
  onMove,
  onOpen,
  onAdd,
}: {
  tasks: Task[];
  members: Member[];
  projects: Project[];
  onMove: (taskId: string, status: TaskStatus) => void;
  onOpen: (task: Task) => void;
  onAdd: (status: TaskStatus) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {columns.map((column) => {
        const columnTasks = tasks
          .filter((task) => task.status === column.id)
          .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        return (
          <div
            key={column.id}
            onDragOver={(event) => {
              event.preventDefault();
              setOverColumn(column.id);
            }}
            onDragLeave={(event) => {
              if (event.currentTarget.contains(event.relatedTarget as Node)) return;
              setOverColumn((previous) => (previous === column.id ? null : previous));
            }}
            onDrop={(event) => {
              event.preventDefault();
              const id = event.dataTransfer.getData('text/plain') || draggingId;
              if (id) onMove(id, column.id);
              setDraggingId(null);
              setOverColumn(null);
            }}
            className={cn(
              'flex w-[286px] shrink-0 flex-col rounded-xl border border-line bg-bg/60 transition-colors',
              overColumn === column.id && 'border-brand/50 bg-brand/[0.03]',
            )}
          >
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: column.color }} />
                <h2 className="text-[12px] font-semibold text-fg">{column.label}</h2>
                <span className="rounded bg-fg/[0.06] px-1.5 text-[10px] font-semibold text-muted">{columnTasks.length}</span>
              </div>
              <button
                onClick={() => onAdd(column.id)}
                aria-label={`Add task to ${column.label}`}
                className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex min-h-[140px] flex-1 flex-col gap-2 overflow-y-auto p-2 pt-0 scrollbar-thin">
              {columnTasks.map((task) => {
                const assignee = members.find((member) => member.id === task.assigneeId);
                const project = projects.find((entry) => entry.id === task.projectId);
                return (
                  <article
                    key={task.id}
                    draggable
                    role="button"
                    tabIndex={0}
                    aria-label={`Open task ${task.title}`}
                    onClick={() => onOpen(task)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onOpen(task);
                      }
                    }}
                    onDragStart={(event) => {
                      setDraggingId(task.id);
                      event.dataTransfer.setData('text/plain', task.id);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setOverColumn(null);
                    }}
                    className={cn(
                      'group cursor-grab rounded-lg border border-line bg-surface p-3 shadow-sm transition-all hover:border-brand/40 hover:shadow-card active:cursor-grabbing',
                      draggingId === task.id && 'opacity-40',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[12px] font-medium leading-snug text-fg">{task.title}</p>
                      <GripVertical className="mt-0.5 h-3 w-3 shrink-0 text-faint opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {project && (
                        <span className="inline-flex items-center gap-1 rounded bg-fg/[0.05] px-1.5 py-0.5 text-[10px] text-muted">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                          {project.name.split(' ')[0]}
                        </span>
                      )}
                      {task.labels.slice(0, 1).map((label) => (
                        <span key={label} className="rounded bg-fg/[0.05] px-1.5 py-0.5 text-[10px] text-muted">
                          {label}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <PriorityBadge priority={task.priority} />
                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted">
                          <CalendarDays className="h-3 w-3" />
                          {formatDate(task.dueDate, { month: 'short', day: 'numeric' })}
                        </span>
                        {assignee && <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />}
                      </div>
                    </div>
                  </article>
                );
              })}
              {columnTasks.length === 0 && (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-line px-3 py-6 text-center text-[11px] text-faint">
                  Drop tasks here
                </div>
              )}
              <button
                onClick={() => onAdd(column.id)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-line py-2 text-[11px] font-medium text-muted transition-colors hover:border-brand/40 hover:text-brand"
              >
                <Plus className="h-3 w-3" /> Add task
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
