import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Mail,
  Minus,
  MoreHorizontal,
  Send,
  Shield,
  Trash2,
  UserPlus,
  UserRound,
} from 'lucide-react';
import type { Member, MemberRole } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { formatDate } from '@/lib/utils';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Select,
  StatusBadge,
  Tabs,
} from '@/components/ui/primitives';
import { ConfirmDialog, Drawer, Dropdown, MenuItem, MenuSeparator } from '@/components/ui/overlays';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';
import { InviteMemberModal } from '@/components/modals/EntityModals';
import { DataTable, type Column } from '@/components/ui/DataTable';

const roleDescriptions: Array<{ role: MemberRole; description: string }> = [
  { role: 'Owner', description: 'Full access, including billing, security and workspace deletion.' },
  { role: 'Admin', description: 'Manage members, settings, billing and every project.' },
  { role: 'Member', description: 'Create and edit projects, tasks, customers and messages.' },
  { role: 'Viewer', description: 'Read-only access to projects, analytics and reports.' },
];

const permissions: Array<{ label: string; values: boolean[] }> = [
  { label: 'View projects & tasks', values: [true, true, true, true] },
  { label: 'Create & edit projects', values: [true, true, true, false] },
  { label: 'Manage customers & billing', values: [true, true, false, false] },
  { label: 'Invite team members', values: [true, true, false, false] },
  { label: 'Manage integrations', values: [true, true, false, false] },
  { label: 'Change workspace settings', values: [true, true, false, false] },
  { label: 'Delete workspace', values: [true, false, false, false] },
];

export default function Team() {
  const { state, updateItem, removeItem } = useApp();
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState('members');
  const [roleFilter, setRoleFilter] = useState('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<Member | null>(null);

  useEffect(() => {
    if (searchParams.get('invite') === '1') {
      setInviteOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('invite');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const invited = state.members.filter((member) => member.status === 'invited');
  const members = useMemo(
    () => state.members.filter((member) => roleFilter === 'all' || member.role === roleFilter),
    [state.members, roleFilter],
  );
  const selectedMember = state.members.find((member) => member.id === selectedMemberId) ?? null;

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      toast({ title: 'Email copied', variant: 'success' });
    } catch {
      toast({ title: 'Could not copy email', variant: 'error' });
    }
  };

  const columns: Column<Member>[] = [
    {
      key: 'name',
      header: 'Member',
      sortable: true,
      sortValue: (row) => row.name,
      csvValue: (row) => row.name,
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={row.name} color={row.avatarColor} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-fg">{row.name}</p>
            <p className="truncate text-[10.5px] text-faint">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      sortable: true,
      sortValue: (row) => row.role,
      render: (row) =>
        row.role === 'Owner' ? (
          <Badge variant="brand">Owner</Badge>
        ) : (
          <div onClick={(event) => event.stopPropagation()}>
            <Select
              aria-label={`Role for ${row.name}`}
              wrapperClassName="w-[108px]"
              className="h-7 text-[11px]"
              value={row.role}
              onChange={(event) => {
                updateItem('members', row.id, { role: event.target.value as MemberRole });
                toast({ title: 'Role updated', description: `${row.name} is now ${event.target.value}.`, variant: 'success' });
              }}
            >
              <option>Admin</option>
              <option>Member</option>
              <option>Viewer</option>
            </Select>
          </div>
        ),
    },
    { key: 'department', header: 'Department', sortable: true, sortValue: (row) => row.department, render: (row) => <span className="text-[11.5px] text-muted">{row.department}</span> },
    { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'joinedAt',
      header: 'Joined',
      sortable: true,
      sortValue: (row) => row.joinedAt,
      render: (row) => <span className="whitespace-nowrap text-[11px] text-muted">{formatDate(row.joinedAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span>,
    },
    {
      key: 'actions',
      header: '',
      alwaysVisible: true,
      className: 'w-10 text-right',
      render: (row) => (
        <div onClick={(event) => event.stopPropagation()}>
          <Dropdown
            width="w-44"
            trigger={
              <button aria-label={`Actions for ${row.name}`} className="rounded-md p-1 text-faint transition-colors hover:bg-fg/5 hover:text-fg">
                <MoreHorizontal className="h-4 w-4" />
              </button>
            }
          >
            <MenuItem icon={<UserRound className="h-3.5 w-3.5" />} onClick={() => setSelectedMemberId(row.id)}>View profile</MenuItem>
            <MenuItem icon={<Copy className="h-3.5 w-3.5" />} onClick={() => copyEmail(row.email)}>Copy email</MenuItem>
            <MenuSeparator />
            <MenuItem danger disabled={row.role === 'Owner'} icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setRemoveTarget(row)}>Remove member</MenuItem>
          </Dropdown>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team"
        description={`${state.members.length} people in your workspace${invited.length ? ` · ${invited.length} pending invite${invited.length > 1 ? 's' : ''}` : ''}.`}
        actions={
          <Button variant="primary" leftIcon={<UserPlus className="h-3.5 w-3.5" />} onClick={() => setInviteOpen(true)}>
            Invite member
          </Button>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'members', label: 'Members', count: state.members.length },
          { value: 'roles', label: 'Roles & permissions' },
          { value: 'invites', label: 'Pending invites', count: invited.length },
        ]}
      />

      {tab === 'members' && (
        <DataTable
          data={members}
          columns={columns}
          pageSize={8}
          csvName="velora-team.csv"
          searchKeys={['name', 'email', 'department']}
          searchPlaceholder="Search team…"
          onRowClick={(row) => setSelectedMemberId(row.id)}
          emptyTitle="No team members found"
          emptyDescription="Try another role filter or invite someone new."
          emptyAction={<Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>Invite member</Button>}
          toolbar={
            <Select aria-label="Filter by role" wrapperClassName="w-[130px]" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
              <option value="all">All roles</option>
              <option>Owner</option>
              <option>Admin</option>
              <option>Member</option>
              <option>Viewer</option>
            </Select>
          }
        />
      )}

      {tab === 'roles' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {roleDescriptions.map((entry) => {
              const count = state.members.filter((member) => member.role === entry.role).length;
              return (
                <Card key={entry.role} className="p-4">
                  <div className="flex items-center justify-between">
                    <Badge variant={entry.role === 'Owner' ? 'brand' : entry.role === 'Admin' ? 'info' : entry.role === 'Member' ? 'success' : 'neutral'}>
                      {entry.role}
                    </Badge>
                    <span className="text-[10.5px] text-faint">{count} {count === 1 ? 'member' : 'members'}</span>
                  </div>
                  <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">{entry.description}</p>
                </Card>
              );
            })}
          </div>

          <Card>
            <CardHeader title="Permission matrix" description="What each role can do in this workspace" action={<Badge variant="outline"><Shield className="h-3 w-3" /> Workspace roles</Badge>} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-line bg-bg/50">
                    <th className="px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted">Capability</th>
                    {roleDescriptions.map((entry) => (
                      <th key={entry.role} className="px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted">{entry.role}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {permissions.map((permission) => (
                    <tr key={permission.label}>
                      <td className="px-4 py-2.5 text-[11.5px] text-fg">{permission.label}</td>
                      {permission.values.map((allowed, index) => (
                        <td key={index} className="px-3 py-2.5 text-center">
                          {allowed ? (
                            <Check className="mx-auto h-3.5 w-3.5 text-positive" aria-label="Allowed" />
                          ) : (
                            <Minus className="mx-auto h-3.5 w-3.5 text-faint" aria-label="Not allowed" />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'invites' && (
        <Card>
          <CardHeader title="Pending invites" description="People who have been invited but haven’t joined yet" action={<Button variant="secondary" size="sm" onClick={() => setInviteOpen(true)}>Invite</Button>} />
          {invited.length === 0 ? (
            <EmptyState
              icon={<Mail className="h-5 w-5" />}
              title="No pending invites"
              description="Everyone you’ve invited has joined. Invite another teammate to grow the workspace."
              action={<Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>Invite member</Button>}
            />
          ) : (
            <div className="divide-y divide-line">
              {invited.map((member) => (
                <div key={member.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <Avatar name={member.name} color={member.avatarColor} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-fg">{member.name}</p>
                    <p className="truncate text-[10.5px] text-faint">{member.email} · invited {formatDate(member.joinedAt)}</p>
                  </div>
                  <Badge variant="outline">{member.role}</Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon={<Send className="h-3 w-3" />}
                    onClick={() => {
                      updateItem('members', member.id, { joinedAt: new Date().toISOString().slice(0, 10) });
                      toast({ title: 'Invite resent', description: member.email, variant: 'success' });
                    }}
                  >
                    Resend
                  </Button>
                  <Button variant="ghost" size="sm" className="text-negative hover:bg-negative/10 hover:text-negative" onClick={() => setRemoveTarget(member)}>
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <Drawer
        open={!!selectedMember}
        onClose={() => setSelectedMemberId(null)}
        title={selectedMember?.name}
        description={selectedMember?.email}
        footer={
          selectedMember ? (
            <>
              <Button
                variant="ghost"
                className="mr-auto text-negative hover:bg-negative/10 hover:text-negative"
                leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                disabled={selectedMember.role === 'Owner'}
                onClick={() => setRemoveTarget(selectedMember)}
              >
                Remove
              </Button>
              <Button variant="secondary" onClick={() => setSelectedMemberId(null)}>Close</Button>
              <Button variant="primary" leftIcon={<Mail className="h-3.5 w-3.5" />} onClick={() => { window.location.href = `mailto:${selectedMember.email}`; }}>
                Email
              </Button>
            </>
          ) : undefined
        }
      >
        {selectedMember && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Avatar name={selectedMember.name} color={selectedMember.avatarColor} size="xl" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-fg">{selectedMember.name}</p>
                <p className="truncate text-[11px] text-muted">{selectedMember.email}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Badge variant="brand">{selectedMember.role}</Badge>
                  <StatusBadge status={selectedMember.status} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Projects', value: state.projects.filter((project) => project.ownerId === selectedMember.id).length },
                { label: 'Tasks', value: state.tasks.filter((task) => task.assigneeId === selectedMember.id).length },
                { label: 'Done', value: state.tasks.filter((task) => task.assigneeId === selectedMember.id && task.status === 'done').length },
              ].map((stat) => (
                <div key={stat.label} className="rounded-lg border border-line bg-bg/50 px-2 py-2 text-center">
                  <p className="text-base font-semibold text-fg">{stat.value}</p>
                  <p className="text-[9.5px] uppercase tracking-wide text-faint">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Department', value: selectedMember.department },
                { label: 'Location', value: selectedMember.location },
                { label: 'Joined', value: formatDate(selectedMember.joinedAt) },
                { label: 'Status', value: selectedMember.status },
              ].map((item) => (
                <div key={item.label}>
                  <p className="text-[10px] uppercase tracking-wide text-faint">{item.label}</p>
                  <p className="mt-0.5 text-[12px] font-medium capitalize text-fg">{item.value}</p>
                </div>
              ))}
            </div>

            <Field label="Workspace role" hint={selectedMember.role === 'Owner' ? 'Transfer ownership from workspace settings first.' : 'Changes apply immediately.'}>
              <Select
                value={selectedMember.role}
                disabled={selectedMember.role === 'Owner'}
                onChange={(event) => {
                  updateItem('members', selectedMember.id, { role: event.target.value as MemberRole });
                  toast({ title: 'Role updated', description: `${selectedMember.name} is now ${event.target.value}.`, variant: 'success' });
                }}
              >
                {selectedMember.role === 'Owner' && <option>Owner</option>}
                <option>Admin</option>
                <option>Member</option>
                <option>Viewer</option>
              </Select>
            </Field>

            <div className="rounded-lg border border-line bg-bg/50 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">Activity</p>
              <div className="mt-2 space-y-2 text-[11px]">
                <div className="flex items-center justify-between"><span className="text-muted">Last role change</span><span className="text-fg">Today</span></div>
                <div className="flex items-center justify-between"><span className="text-muted">Member since</span><span className="text-fg">{formatDate(selectedMember.joinedAt)}</span></div>
                <div className="flex items-center justify-between"><span className="text-muted">Two-factor auth</span><span className="text-positive">Enabled</span></div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <InviteMemberModal open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (!removeTarget) return;
          removeItem('members', removeTarget.id);
          if (selectedMemberId === removeTarget.id) setSelectedMemberId(null);
          toast({ title: 'Member removed', description: `${removeTarget.name} no longer has access.`, variant: 'success' });
        }}
        title="Remove member"
        description={`${removeTarget?.name} will lose access to this workspace immediately. Their assigned tasks remain.`}
        confirmLabel="Remove member"
      />
    </div>
  );
}
