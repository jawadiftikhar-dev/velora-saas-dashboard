import { useEffect, useState } from 'react';
import type { Customer, Member, Product, Project, Task, TaskStatus } from '@/types';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { uid } from '@/lib/utils';
import { Button, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/overlays';

const palette = ['#6d5ef2', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#f97316', '#06b6d4', '#64748b'];
const today = () => new Date().toISOString().slice(0, 10);

function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {palette.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={`Use color ${color}`}
          onClick={() => onChange(color)}
          className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${value === color ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface' : ''}`}
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}

/* -------------------------------- Project -------------------------------- */

export function ProjectModal({ open, onClose, project }: { open: boolean; onClose: () => void; project?: Project | null }) {
  const { state, addItem, updateItem } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'active',
    priority: 'medium',
    dueDate: '',
    budget: '0',
    ownerId: state.members[0]?.id ?? '',
    memberIds: [] as string[],
    tags: '',
    color: palette[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      project
        ? {
            name: project.name,
            description: project.description,
            status: project.status,
            priority: project.priority,
            dueDate: project.dueDate,
            budget: String(project.budget),
            ownerId: project.ownerId,
            memberIds: project.memberIds,
            tags: project.tags.join(', '),
            color: project.color,
          }
        : {
            name: '',
            description: '',
            status: 'active',
            priority: 'medium',
            dueDate: '',
            budget: '0',
            ownerId: state.members[0]?.id ?? '',
            memberIds: [state.members[0]?.id].filter(Boolean) as string[],
            tags: '',
            color: palette[0],
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, project]);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Project name is required.';
    if (!form.dueDate) nextErrors.dueDate = 'Choose a target date.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      status: form.status as Project['status'],
      priority: form.priority as Project['priority'],
      dueDate: form.dueDate,
      budget: Number(form.budget) || 0,
      ownerId: form.ownerId,
      memberIds: form.memberIds.length ? form.memberIds : [form.ownerId],
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      color: form.color,
    };

    if (project) {
      updateItem('projects', project.id, payload);
      toast({ title: 'Project updated', description: `${payload.name} was saved.`, variant: 'success' });
    } else {
      addItem('projects', {
        ...payload,
        id: uid('pr'),
        progress: 0,
        spent: 0,
        createdAt: today(),
      });
      toast({ title: 'Project created', description: `${payload.name} is ready for your team.`, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description={project ? 'Update project details and ownership.' : 'Set up a project for your team to collaborate on.'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{project ? 'Save changes' : 'Create project'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project name" error={errors.name} className="sm:col-span-2">
          <Input
            placeholder="e.g. Atlas Design System"
            value={form.name}
            invalid={!!errors.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <Textarea
            rows={3}
            placeholder="What is this project about?"
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="active">Active</option>
            <option value="on-hold">On hold</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>
        <Field label="Priority">
          <Select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </Field>
        <Field label="Target date" error={errors.dueDate}>
          <Input type="date" value={form.dueDate} invalid={!!errors.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
        </Field>
        <Field label="Budget (USD)">
          <Input type="number" min={0} value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} placeholder="0" />
        </Field>
        <Field label="Owner">
          <Select value={form.ownerId} onChange={(event) => setForm({ ...form, ownerId: event.target.value })}>
            {state.members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Tags" hint="Comma separated, e.g. Design, Platform">
          <Input value={form.tags} onChange={(event) => setForm({ ...form, tags: event.target.value })} placeholder="Design, Platform" />
        </Field>
        <Field label="Team" className="sm:col-span-2">
          <div className="flex flex-wrap gap-1.5">
            {state.members.filter((member) => member.status !== 'suspended').map((member) => {
              const selected = form.memberIds.includes(member.id);
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      memberIds: selected ? form.memberIds.filter((id) => id !== member.id) : [...form.memberIds, member.id],
                    })
                  }
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    selected ? 'border-brand/40 bg-brand/10 text-brand' : 'border-line text-muted hover:text-fg'
                  }`}
                >
                  {member.name}
                </button>
              );
            })}
          </div>
        </Field>
        <Field label="Accent color" className="sm:col-span-2">
          <ColorPicker value={form.color} onChange={(color) => setForm({ ...form, color })} />
        </Field>
      </div>
    </Modal>
  );
}

/* ---------------------------------- Task ---------------------------------- */

export function TaskModal({
  open,
  onClose,
  task,
  defaultStatus = 'todo',
  defaultProjectId,
  defaultDate,
}: {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultStatus?: TaskStatus;
  defaultProjectId?: string;
  defaultDate?: string;
}) {
  const { state, addItem, updateItem } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: '',
    description: '',
    status: defaultStatus,
    priority: 'medium',
    assigneeId: state.members[0]?.id ?? '',
    projectId: defaultProjectId ?? state.projects[0]?.id ?? '',
    dueDate: defaultDate ?? '',
    labels: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      task
        ? {
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            assigneeId: task.assigneeId,
            projectId: task.projectId,
            dueDate: task.dueDate,
            labels: task.labels.join(', '),
          }
        : {
            title: '',
            description: '',
            status: defaultStatus,
            priority: 'medium',
            assigneeId: state.members[0]?.id ?? '',
            projectId: defaultProjectId ?? state.projects[0]?.id ?? '',
            dueDate: defaultDate ?? '',
            labels: '',
          },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, task, defaultStatus, defaultProjectId, defaultDate]);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) nextErrors.title = 'Task title is required.';
    if (!form.projectId) nextErrors.projectId = 'Select a project.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      status: form.status as TaskStatus,
      priority: form.priority as Task['priority'],
      assigneeId: form.assigneeId,
      projectId: form.projectId,
      dueDate: form.dueDate || today(),
      labels: form.labels.split(',').map((label) => label.trim()).filter(Boolean),
    };

    if (task) {
      updateItem('tasks', task.id, payload);
      toast({ title: 'Task updated', variant: 'success' });
    } else {
      addItem('tasks', { ...payload, id: uid('t'), createdAt: new Date().toISOString() });
      toast({ title: 'Task created', description: payload.title, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New task'}
      description={task ? 'Update the task details and workflow state.' : 'Capture a unit of work and assign it to a teammate.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{task ? 'Save changes' : 'Create task'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" error={errors.title} className="sm:col-span-2">
          <Input
            placeholder="What needs to be done?"
            value={form.title}
            invalid={!!errors.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <Textarea rows={3} placeholder="Add context, acceptance criteria or links…" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as TaskStatus })}>
            <option value="backlog">Backlog</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="review">In review</option>
            <option value="done">Done</option>
          </Select>
        </Field>
        <Field label="Priority">
          <Select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </Select>
        </Field>
        <Field label="Project" error={errors.projectId}>
          <Select value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })}>
            {state.projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Assignee">
          <Select value={form.assigneeId} onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}>
            {state.members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Due date">
          <Input type="date" value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
        </Field>
        <Field label="Labels" hint="Comma separated">
          <Input value={form.labels} onChange={(event) => setForm({ ...form, labels: event.target.value })} placeholder="Frontend, Bug" />
        </Field>
      </div>
    </Modal>
  );
}

/* -------------------------------- Customer -------------------------------- */

export function CustomerModal({ open, onClose, customer }: { open: boolean; onClose: () => void; customer?: Customer | null }) {
  const { addItem, updateItem } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    plan: 'Pro',
    status: 'active',
    mrr: '99',
    country: '',
    phone: '',
    website: '',
    notes: '',
    avatarColor: palette[1],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      customer
        ? {
            name: customer.name,
            email: customer.email,
            company: customer.company,
            plan: customer.plan,
            status: customer.status,
            mrr: String(customer.mrr),
            country: customer.country,
            phone: customer.phone,
            website: customer.website,
            notes: customer.notes,
            avatarColor: customer.avatarColor,
          }
        : {
            name: '',
            email: '',
            company: '',
            plan: 'Pro',
            status: 'active',
            mrr: '99',
            country: '',
            phone: '',
            website: '',
            notes: '',
            avatarColor: palette[1],
          },
    );
  }, [open, customer]);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      plan: form.plan as Customer['plan'],
      status: form.status as Customer['status'],
      mrr: Number(form.mrr) || 0,
      country: form.country.trim(),
      phone: form.phone.trim(),
      website: form.website.trim(),
      notes: form.notes.trim(),
      avatarColor: form.avatarColor,
    };

    if (customer) {
      updateItem('customers', customer.id, payload);
      toast({ title: 'Customer updated', description: payload.name, variant: 'success' });
    } else {
      addItem('customers', { ...payload, id: uid('c'), joinedAt: today() });
      toast({ title: 'Customer added', description: `${payload.name} was added to your workspace.`, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={customer ? 'Edit customer' : 'Add customer'}
      description="Keep account and billing details in one place."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{customer ? 'Save changes' : 'Add customer'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Jane Cooper" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" value={form.email} invalid={!!errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="jane@company.com" />
        </Field>
        <Field label="Company">
          <Input value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} placeholder="Acme Inc." />
        </Field>
        <Field label="Country">
          <Input value={form.country} onChange={(event) => setForm({ ...form, country: event.target.value })} placeholder="United States" />
        </Field>
        <Field label="Plan">
          <Select value={form.plan} onChange={(event) => setForm({ ...form, plan: event.target.value })}>
            {['Free', 'Pro', 'Business', 'Enterprise'].map((plan) => <option key={plan}>{plan}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="active">Active</option>
            <option value="trialing">Trialing</option>
            <option value="past_due">Past due</option>
            <option value="churned">Churned</option>
          </Select>
        </Field>
        <Field label="Monthly revenue (USD)">
          <Input type="number" min={0} value={form.mrr} onChange={(event) => setForm({ ...form, mrr: event.target.value })} placeholder="99" />
        </Field>
        <Field label="Phone">
          <Input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+1 (555) 000-0000" />
        </Field>
        <Field label="Website" className="sm:col-span-2">
          <Input value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} placeholder="company.com" />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <Textarea rows={3} value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Context, preferences, next steps…" />
        </Field>
        <Field label="Avatar color" className="sm:col-span-2">
          <ColorPicker value={form.avatarColor} onChange={(color) => setForm({ ...form, avatarColor: color })} />
        </Field>
      </div>
    </Modal>
  );
}

/* --------------------------------- Product -------------------------------- */

export function ProductModal({ open, onClose, product }: { open: boolean; onClose: () => void; product?: Product | null }) {
  const { addItem, updateItem } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: 'Platform',
    price: '49',
    billing: 'monthly',
    status: 'active',
    icon: 'layers',
    color: palette[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(
      product
        ? {
            name: product.name,
            description: product.description,
            category: product.category,
            price: String(product.price),
            billing: product.billing,
            status: product.status,
            icon: product.icon,
            color: product.color,
          }
        : { name: '', description: '', category: 'Platform', price: '49', billing: 'monthly', status: 'active', icon: 'layers', color: palette[0] },
    );
  }, [open, product]);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Product name is required.';
    if (Number(form.price) < 0) nextErrors.price = 'Price cannot be negative.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      price: Number(form.price) || 0,
      billing: form.billing as Product['billing'],
      status: form.status as Product['status'],
      icon: form.icon,
      color: form.color,
    };
    if (product) {
      updateItem('products', product.id, payload);
      toast({ title: 'Product updated', variant: 'success' });
    } else {
      addItem('products', { ...payload, id: uid('prod'), subscribers: 0, revenue: 0 });
      toast({ title: 'Product created', description: payload.name, variant: 'success' });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Edit product' : 'New product'}
      description="Define what you sell and how it is billed."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>{product ? 'Save changes' : 'Create product'}</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name} className="sm:col-span-2">
          <Input value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Velora Pro" />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <Textarea rows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What does this product include?" />
        </Field>
        <Field label="Category">
          <Select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {['Platform', 'Analytics', 'Service', 'Add-on'].map((category) => <option key={category}>{category}</option>)}
          </Select>
        </Field>
        <Field label="Billing">
          <Select value={form.billing} onChange={(event) => setForm({ ...form, billing: event.target.value })}>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
            <option value="one-time">One-time</option>
          </Select>
        </Field>
        <Field label="Price (USD)" error={errors.price}>
          <Input type="number" min={0} value={form.price} invalid={!!errors.price} onChange={(event) => setForm({ ...form, price: event.target.value })} placeholder="49" />
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>
        <Field label="Icon">
          <Select value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })}>
            {['layers', 'sparkles', 'building', 'chart', 'headset', 'rocket'].map((icon) => <option key={icon}>{icon}</option>)}
          </Select>
        </Field>
        <Field label="Accent color">
          <ColorPicker value={form.color} onChange={(color) => setForm({ ...form, color })} />
        </Field>
      </div>
    </Modal>
  );
}

/* ------------------------------ Invite member ------------------------------ */

export function InviteMemberModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, addItem } = useApp();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', role: 'Member', department: 'Product' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setForm({ name: '', email: '', role: 'Member', department: 'Product' });
      setErrors({});
    }
  }, [open]);

  const submit = () => {
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    else if (state.members.some((member) => member.email.toLowerCase() === form.email.toLowerCase())) nextErrors.email = 'This person is already in your workspace.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    addItem('members', {
      id: uid('m'),
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role as Member['role'],
      department: form.department,
      status: 'invited',
      joinedAt: today(),
      location: 'Remote',
      avatarColor: palette[Math.floor(Math.random() * palette.length)],
    });
    toast({ title: 'Invitation sent', description: `${form.email} was invited as ${form.role}.`, variant: 'success' });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite teammate"
      description="They'll receive an email invitation to join your workspace."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={submit}>Send invite</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input type="email" value={form.email} invalid={!!errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="alex@company.com" />
        </Field>
        <Field label="Role">
          <Select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option>Admin</option>
            <option>Member</option>
            <option>Viewer</option>
          </Select>
        </Field>
        <Field label="Department">
          <Select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
            {['Product', 'Engineering', 'Design', 'Growth', 'Support', 'Finance'].map((department) => <option key={department}>{department}</option>)}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}
