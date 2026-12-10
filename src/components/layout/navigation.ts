import {
  BarChart3,
  Bell,
  CreditCard,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  MessageSquare,
  Package,
  Plug,
  Settings,
  Users,
  FileBarChart,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavSection {
  label: string;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    label: 'Main',
    items: [
      { label: 'Overview', to: '/', icon: LayoutDashboard, end: true },
      { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { label: 'Projects', to: '/projects', icon: FolderKanban },
      { label: 'Tasks', to: '/tasks', icon: ListChecks },
      { label: 'Customers', to: '/customers', icon: Users },
      { label: 'Messages', to: '/messages', icon: MessageSquare },
    ],
  },
  {
    label: 'Revenue',
    items: [
      { label: 'Billing', to: '/billing', icon: CreditCard },
      { label: 'Products', to: '/products', icon: Package },
      { label: 'Reports', to: '/reports', icon: FileBarChart },
    ],
  },
  {
    label: 'Organization',
    items: [
      { label: 'Team', to: '/team', icon: Users },
      { label: 'Integrations', to: '/integrations', icon: Plug },
      { label: 'Notifications', to: '/notifications', icon: Bell },
    ],
  },
  {
    label: 'Support',
    items: [
      { label: 'Help center', to: '/help', icon: HelpCircle },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

export const allNavItems = navSections.flatMap((section) => section.items);
