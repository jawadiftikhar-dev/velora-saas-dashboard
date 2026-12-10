import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Compass,
  FolderKanban,
  HelpCircle,
  Home,
  LifeBuoy,
  RefreshCw,
  Settings,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/primitives';

const quickLinks = [
  { label: 'Overview', icon: Home, path: '/' },
  { label: 'Projects', icon: FolderKanban, path: '/projects' },
  { label: 'Customers', icon: Users, path: '/customers' },
  { label: 'Analytics', icon: BarChart3, path: '/analytics' },
  { label: 'Help center', icon: HelpCircle, path: '/help' },
  { label: 'Settings', icon: Settings, path: '/settings/account' },
];

export function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-line bg-surface shadow-card">
          <Compass className="h-9 w-9 text-brand" />
          <span className="absolute -right-2 -top-2 rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">404</span>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">Page not found</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-fg">This page drifted out of orbit</h1>
        <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
          The page you’re looking for doesn’t exist, was moved, or you may not have access to it.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="primary" leftIcon={<Home className="h-3.5 w-3.5" />} onClick={() => navigate('/')}>Back to dashboard</Button>
          <Button variant="secondary" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />} onClick={() => navigate(-1)}>Go back</Button>
        </div>
        <div className="mt-8">
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-faint">Popular destinations</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.label}
                  onClick={() => navigate(link.path)}
                  className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-left text-[11px] font-medium text-muted shadow-card transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:text-fg"
                >
                  <Icon className="h-3.5 w-3.5 text-brand" /> {link.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ErrorPage({ error, onRetry }: { error?: Error; onRetry?: () => void }) {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-5 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-negative/20 bg-negative/[0.04] shadow-card">
          <AlertTriangle className="h-9 w-9 text-negative" />
          <span className="absolute -right-2 -top-2 rounded-full bg-negative px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">500</span>
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-negative">Something went wrong</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-fg">We hit an unexpected error</h1>
        <p className="mx-auto mt-2 max-w-sm text-[12.5px] leading-relaxed text-muted">
          The page couldn’t be loaded. Try again, or head back to your dashboard. If it keeps happening, our team can help.
        </p>
        {error?.message && (
          <div className="mx-auto mt-4 max-w-md rounded-lg border border-line bg-surface px-3 py-2 text-left font-mono text-[10.5px] leading-relaxed text-muted">
            <span className="text-negative">Error:</span> {error.message}
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="primary" leftIcon={<RefreshCw className="h-3.5 w-3.5" />} onClick={onRetry ?? (() => window.location.reload())}>Try again</Button>
          <Button variant="secondary" leftIcon={<Home className="h-3.5 w-3.5" />} onClick={() => navigate('/')}>Back to dashboard</Button>
          <Button variant="ghost" leftIcon={<LifeBuoy className="h-3.5 w-3.5" />} onClick={() => navigate('/help')}>Contact support</Button>
        </div>
        <p className="mt-8 flex items-center justify-center gap-1.5 text-[10px] text-faint">
          <CheckCircle2 className="h-3 w-3 text-positive" /> All other systems are operational
        </p>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught application error', error, info);
  }

  render() {
    if (this.state.error) {
      return <ErrorPage error={this.state.error} onRetry={() => this.setState({ error: null })} />;
    }
    return this.props.children;
  }
}
