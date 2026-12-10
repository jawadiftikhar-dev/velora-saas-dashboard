import { lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useApp } from '@/store/AppStore';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary, ErrorPage, NotFound } from '@/pages/NotFound';
import { ForgotPassword, Login, Register, ResetPassword } from '@/pages/auth/AuthPages';

const Overview = lazy(() => import('@/pages/Overview'));
const Analytics = lazy(() => import('@/pages/Analytics'));
const Projects = lazy(() => import('@/pages/Projects'));
const ProjectDetail = lazy(() => import('@/pages/ProjectDetail'));
const Tasks = lazy(() => import('@/pages/Tasks'));
const Customers = lazy(() => import('@/pages/Customers'));
const CustomerDetail = lazy(() => import('@/pages/CustomerDetail'));
const Billing = lazy(() => import('@/pages/Billing'));
const Products = lazy(() => import('@/pages/Products'));
const Team = lazy(() => import('@/pages/Team'));
const Notifications = lazy(() => import('@/pages/Notifications'));
const Messages = lazy(() => import('@/pages/Messages'));
const Reports = lazy(() => import('@/pages/Reports'));
const Integrations = lazy(() => import('@/pages/Integrations'));
const Help = lazy(() => import('@/pages/Help'));
const Profile = lazy(() => import('@/pages/Profile'));
const Settings = lazy(() => import('@/pages/settings/Settings'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

const pageLabels: Record<string, string> = {
  analytics: 'Analytics',
  projects: 'Projects',
  tasks: 'Tasks',
  customers: 'Customers',
  billing: 'Billing & subscriptions',
  products: 'Products & services',
  team: 'Team',
  notifications: 'Notifications',
  messages: 'Messages',
  reports: 'Reports',
  integrations: 'Integrations',
  help: 'Help center',
  profile: 'Profile',
  settings: 'Settings',
  account: 'Account settings',
  workspace: 'Workspace settings',
  security: 'Security settings',
  preferences: 'Preferences',
  login: 'Sign in',
  register: 'Create account',
  'forgot-password': 'Forgot password',
  'reset-password': 'Reset password',
  error: 'Error',
};

function PageTitle() {
  const location = useLocation();
  const { state } = useApp();

  useEffect(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) {
      document.title = 'Velora · Free SaaS Dashboard Template';
      return;
    }
    const last = segments[segments.length - 1];
    const previous = segments[segments.length - 2];
    let label = pageLabels[last];
    if (previous === 'projects') label = state.projects.find((project) => project.id === last)?.name ?? 'Project';
    if (previous === 'customers') label = state.customers.find((customer) => customer.id === last)?.name ?? 'Customer';
    document.title = `${label ?? 'Page not found'} · Velora`;
  }, [location.pathname, state.projects, state.customers]);

  return null;
}

export default function App() {
  const baseUrl = import.meta.env.BASE_URL;
  return (
    <BrowserRouter basename={baseUrl === '/' ? undefined : baseUrl.replace(/\/$/, '')}>
      <ScrollToTop />
      <PageTitle />
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="customers" element={<Customers />} />
            <Route path="customers/:id" element={<CustomerDetail />} />
            <Route path="billing" element={<Billing />} />
            <Route path="products" element={<Products />} />
            <Route path="team" element={<Team />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="messages" element={<Messages />} />
            <Route path="reports" element={<Reports />} />
            <Route path="integrations" element={<Integrations />} />
            <Route path="help" element={<Help />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings/*" element={<Settings />} />
          </Route>

          <Route path="/error" element={<ErrorPage error={new Error('Failed to load workspace data (demo error page).')} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
