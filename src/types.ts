export type Theme = 'light' | 'dark';
export type Plan = 'Free' | 'Pro' | 'Business' | 'Enterprise';
export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done';
export type ProjectStatus = 'active' | 'on-hold' | 'completed' | 'archived';
export type CustomerStatus = 'active' | 'trialing' | 'past_due' | 'churned';
export type InvoiceStatus = 'paid' | 'open' | 'overdue' | 'draft';
export type MemberRole = 'Owner' | 'Admin' | 'Member' | 'Viewer';
export type IntegrationCategory =
  | 'Communication'
  | 'Developer'
  | 'Design'
  | 'Payments'
  | 'Productivity'
  | 'CRM'
  | 'Support'
  | 'Analytics';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: 'low' | 'medium' | 'high';
  progress: number;
  ownerId: string;
  memberIds: string[];
  dueDate: string;
  budget: number;
  spent: number;
  color: string;
  tags: string[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assigneeId: string;
  projectId: string;
  dueDate: string;
  labels: string[];
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  plan: Plan;
  status: CustomerStatus;
  mrr: number;
  joinedAt: string;
  country: string;
  phone: string;
  website: string;
  notes: string;
  avatarColor: string;
}

export interface Invoice {
  id: string;
  number: string;
  customerId: string;
  amount: number;
  status: InvoiceStatus;
  issuedAt: string;
  dueAt: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  billing: 'monthly' | 'yearly' | 'one-time';
  status: 'active' | 'draft' | 'archived';
  subscribers: number;
  revenue: number;
  icon: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  department: string;
  status: 'active' | 'invited' | 'suspended';
  joinedAt: string;
  location: string;
  avatarColor: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  type: 'system' | 'mention' | 'billing' | 'project' | 'security';
  read: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  authorId: string;
  body: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantId: string;
  subject: string;
  messages: Message[];
  unread: number;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  category: IntegrationCategory;
  connected: boolean;
  color: string;
  icon: string;
}

export interface Report {
  id: string;
  name: string;
  type: 'Revenue' | 'Engagement' | 'Customers' | 'Product' | 'Finance';
  ownerId: string;
  lastRun: string;
  status: 'ready' | 'running' | 'failed';
  schedule: 'None' | 'Daily' | 'Weekly' | 'Monthly';
}

export interface Profile {
  name: string;
  email: string;
  role: string;
  bio: string;
  timezone: string;
  language: string;
  phone: string;
  location: string;
  avatarColor: string;
}

export interface Workspace {
  name: string;
  slug: string;
  plan: Plan;
  logoColor: string;
  defaultRole: MemberRole;
}

export interface Preferences {
  accent: string;
  density: 'comfortable' | 'compact';
  dashboardWidgets: Record<string, boolean>;
  emailNotifications: Record<string, boolean>;
  pushNotifications: Record<string, boolean>;
  marketingEmails: boolean;
}

export interface AppState {
  projects: Project[];
  tasks: Task[];
  customers: Customer[];
  invoices: Invoice[];
  products: Product[];
  members: Member[];
  notifications: AppNotification[];
  conversations: Conversation[];
  integrations: Integration[];
  reports: Report[];
  profile: Profile;
  workspace: Workspace;
  preferences: Preferences;
}

export type CollectionKey =
  | 'projects'
  | 'tasks'
  | 'customers'
  | 'invoices'
  | 'products'
  | 'members'
  | 'notifications'
  | 'conversations'
  | 'integrations'
  | 'reports';
