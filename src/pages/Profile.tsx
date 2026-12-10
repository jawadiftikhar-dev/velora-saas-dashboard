import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  FolderKanban,
  Globe,
  Languages,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { formatDate, initials, timeAgo } from '@/lib/utils';
import { Avatar, Badge, Button, Card, CardHeader, Progress, StatusBadge } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/PageHeader';

export default function Profile() {
  const { state } = useApp();
  const navigate = useNavigate();
  const me = state.members.find((member) => member.email === state.profile.email) ?? state.members[0];
  const myProjects = state.projects.filter((project) => project.ownerId === me?.id);
  const myTasks = state.tasks.filter((task) => task.assigneeId === me?.id);
  const completed = myTasks.filter((task) => task.status === 'done');
  const myReports = state.reports.filter((report) => report.ownerId === me?.id);
  const skills = Array.from(new Set([me?.department ?? 'Product', ...myProjects.flatMap((project) => project.tags)]));

  const stats = [
    { label: 'Projects owned', value: myProjects.length, icon: <FolderKanban className="h-3.5 w-3.5" /> },
    { label: 'Tasks assigned', value: myTasks.length, icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    { label: 'Tasks completed', value: completed.length, icon: <Sparkles className="h-3.5 w-3.5" /> },
    { label: 'Reports owned', value: myReports.length, icon: <Globe className="h-3.5 w-3.5" /> },
  ];

  const recent = [...myTasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Profile"
        description="How you appear across the workspace."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('/settings/account')}>Account settings</Button>
            <Button variant="primary" onClick={() => navigate('/settings/account')}>Edit profile</Button>
          </>
        }
      />

      <Card className="relative overflow-hidden p-0">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-25" />
        <div className="relative flex flex-wrap items-center gap-4 border-b border-line p-5">
          <span
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-lg font-semibold ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]"
            style={{ backgroundColor: `${state.profile.avatarColor}22` }}
          >
            {initials(state.profile.name)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight text-fg">{state.profile.name}</h2>
              <Badge variant="brand" dot>{me?.role ?? 'Member'}</Badge>
              <StatusBadge status={me?.status ?? 'active'} />
            </div>
            <p className="mt-0.5 text-[11.5px] text-muted">{state.profile.role} · {me?.department}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10.5px] text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {state.profile.location}</span>
              <span className="inline-flex items-center gap-1"><Mail className="h-3 w-3" /> {state.profile.email}</span>
              <span className="inline-flex items-center gap-1"><Languages className="h-3 w-3" /> {state.profile.language}</span>
            </div>
          </div>
          <div className="hidden text-right sm:block">
            <p className="font-mono text-[8.5px] uppercase tracking-wider text-faint">Member since</p>
            <p className="mt-0.5 text-[11px] font-medium text-fg">{formatDate(me?.joinedAt ?? '')}</p>
          </div>
        </div>
        <div className="relative flex items-start gap-3 px-5 py-3">
          <span className="mt-0.5 font-mono text-[8.5px] uppercase tracking-wider text-faint">Bio</span>
          <p className="max-w-2xl text-[12px] leading-relaxed text-muted">{state.profile.bio}</p>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label} className="p-3.5">
                <div className="flex items-center justify-between">
                  <p className="text-[9.5px] font-medium uppercase tracking-wide text-muted">{stat.label}</p>
                  <span className="text-faint">{stat.icon}</span>
                </div>
                <p className="mt-1.5 text-xl font-semibold tracking-tight text-fg">{stat.value}</p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader
              title="Recent activity"
              description="Your latest assigned work"
              action={<Link to="/tasks" className="text-[11px] font-medium text-brand hover:underline">All tasks</Link>}
            />
            <div className="divide-y divide-line">
              {recent.map((task) => {
                const project = state.projects.find((entry) => entry.id === task.projectId);
                return (
                  <button key={task.id} onClick={() => navigate(`/tasks?task=${task.id}`)} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-fg/[0.02]">
                    {task.status === 'done' ? <CheckCircle2 className="h-4 w-4 shrink-0 text-positive" /> : <Circle className="h-4 w-4 shrink-0 text-faint" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-medium text-fg">{task.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-[10px] text-faint">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project?.color ?? '#94a3b8' }} />
                        {project?.name ?? 'No project'} · {timeAgo(task.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={task.status} />
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <CardHeader title="Projects you own" description="Active work across the workspace" action={<Link to="/projects" className="text-[11px] font-medium text-brand hover:underline">View all</Link>} />
            <div className="divide-y divide-line">
              {myProjects.slice(0, 4).map((project) => (
                <Link key={project.id} to={`/projects/${project.id}`} className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-fg/[0.02]">
                  <span className="h-7 w-1 rounded-full" style={{ backgroundColor: project.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] font-medium text-fg">{project.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Progress value={project.progress} color={project.color} className="max-w-[160px]" />
                      <span className="text-[9.5px] text-muted">{project.progress}%</span>
                    </div>
                  </div>
                  <StatusBadge status={project.status} />
                  <ArrowRight className="h-3 w-3 text-faint" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Contact" description="How teammates can reach you" />
            <div className="divide-y divide-line">
              {[
                { icon: <Mail className="h-3.5 w-3.5" />, label: 'Email', value: state.profile.email },
                { icon: <Phone className="h-3.5 w-3.5" />, label: 'Phone', value: state.profile.phone || 'Not set' },
                { icon: <MapPin className="h-3.5 w-3.5" />, label: 'Location', value: state.profile.location || 'Remote' },
                { icon: <Globe className="h-3.5 w-3.5" />, label: 'Timezone', value: state.profile.timezone.replace('_', ' ') },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 px-4 py-2.5">
                  <span className="text-faint">{item.icon}</span>
                  <div className="min-w-0">
                    <p className="text-[9.5px] uppercase tracking-wide text-faint">{item.label}</p>
                    <p className="truncate text-[11px] font-medium text-fg">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-line p-2.5">
              <Button variant="secondary" size="sm" className="w-full" onClick={() => navigate('/settings/account')}>Edit contact info</Button>
            </div>
          </Card>

          <Card>
            <CardHeader title="Skills & focus" description="Pulled from your projects" />
            <div className="flex flex-wrap gap-1.5 p-4">
              {skills.map((skill) => (
                <span key={skill} className="rounded-full border border-line bg-bg px-2.5 py-1 text-[10.5px] font-medium text-muted">{skill}</span>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader title="Workspace" />
            <div className="p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-white" style={{ backgroundColor: state.workspace.logoColor }}>V</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-semibold text-fg">{state.workspace.name}</p>
                  <p className="text-[10px] text-muted">velora.app/{state.workspace.slug}</p>
                </div>
                <Badge variant="brand">{state.workspace.plan}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex -space-x-1.5">
                  {state.members.slice(0, 5).map((member) => (
                    <Avatar key={member.id} name={member.name} color={member.avatarColor} size="xs" className="ring-2 ring-surface" />
                  ))}
                </div>
                <span className="flex items-center gap-1 text-[10px] text-muted"><Users className="h-3 w-3" /> {state.members.length} members</span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-1.5">
                <Button variant="secondary" size="sm" onClick={() => navigate('/settings/workspace')}>Workspace</Button>
                <Button variant="secondary" size="sm" onClick={() => navigate('/team')}>Team</Button>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader title="Account" description="Security and plan" />
            <div className="space-y-2 p-4 text-[11px]">
              <div className="flex items-center justify-between"><span className="text-muted">Plan</span><Badge variant="brand">{state.workspace.plan}</Badge></div>
              <div className="flex items-center justify-between"><span className="text-muted">Two-factor auth</span><span className="flex items-center gap-1 font-medium text-positive"><ShieldCheck className="h-3 w-3" /> Enabled</span></div>
              <div className="flex items-center justify-between"><span className="text-muted">Member since</span><span className="font-medium text-fg">{formatDate(me?.joinedAt ?? '')}</span></div>
              <Button variant="secondary" size="sm" className="mt-1 w-full" onClick={() => navigate('/settings/security')}>Security settings</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
