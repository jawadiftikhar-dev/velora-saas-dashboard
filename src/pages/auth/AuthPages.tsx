import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  Star,
  Sun,
  Users,
  Zap,
} from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn, useLocalStorage } from '@/lib/utils';
import { Avatar, Button, Field, Input } from '@/components/ui/primitives';

function AuthLayout({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer: ReactNode }) {
  const { theme, toggleTheme } = useApp();
  return (
    <div className="grid min-h-screen bg-bg lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#0a0a10] p-10 text-white lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-[#221a52] via-[#0d0c18] to-[#0a0a10]" />
        <div className="absolute inset-0 grid-pattern opacity-[0.12]" />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-64 w-64 rounded-full bg-brand/25 blur-[100px]" />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#8a79ff] to-[#5a45e8] text-sm font-bold shadow-lg">V</span>
            <span className="text-sm font-semibold tracking-tight">Velora</span>
          </div>
          <h1 className="mt-16 max-w-md text-[32px] font-semibold leading-[1.15] tracking-tight text-white">
            The operating system for modern SaaS teams.
          </h1>
          <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/55">
            Projects, customers, billing and analytics in one calm, fast workspace.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              { icon: <Zap className="h-3 w-3" />, text: 'One workspace for every team and workflow' },
              { icon: <BarChart3 className="h-3 w-3" />, text: 'Real-time analytics that actually make sense' },
              { icon: <ShieldCheck className="h-3 w-3" />, text: 'Enterprise-grade security, SOC 2 Type II' },
            ].map((feature) => (
              <li key={feature.text} className="flex items-center gap-2.5 text-[12.5px] text-white/75">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/90">{feature.icon}</span>
                {feature.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
            <div className="flex gap-0.5 text-amber-400">
              {[0, 1, 2, 3, 4].map((star) => <Star key={star} className="h-3 w-3 fill-current" />)}
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-white/75">
              “Velora replaced four tools for us. The team actually enjoys updating projects now.”
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Avatar name="Amara Osei" color="#a78bfa" size="sm" />
              <div>
                <p className="text-[11px] font-medium text-white/90">Amara Osei</p>
                <p className="text-[9.5px] text-white/45">COO, Northwind Labs</p>
              </div>
            </div>
          </div>
          <p className="mt-6 text-[10px] text-white/30">© 2026 Velora, Inc. · SOC 2 Type II · GDPR ready</p>
        </div>
      </div>

      <div className="relative flex items-center justify-center px-5 py-10 sm:px-8">
        <button
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="absolute right-4 top-4 rounded-lg p-2 text-muted transition-colors hover:bg-fg/5 hover:text-fg"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7c6bff] to-[#4f3ddb] text-[13px] font-bold text-white">V</span>
            <span className="text-[13px] font-semibold tracking-tight text-fg">Velora</span>
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-fg">{title}</h2>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{description}</p>
          <div className="mt-6">{children}</div>
          <div className="mt-6 text-center text-[11.5px] text-muted">{footer}</div>
        </div>
      </div>
    </div>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password',
  invalid,
  autoComplete,
  id,
  'aria-label': ariaLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  invalid?: boolean;
  autoComplete?: string;
  id?: string;
  'aria-label'?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        aria-label={ariaLabel}
        type={show ? 'text' : 'password'}
        value={value}
        invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-faint transition-colors hover:text-fg"
      >
        {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}

/* ---------------------------------- Login ---------------------------------- */

export function Login() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('sarah@velora.io');
  const [password, setPassword] = useState('velora-demo');
  const [remember, setRemember] = useLocalStorage('velora-remember', true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (!password) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      navigate('/');
      toast({ title: 'Welcome back, Sarah', description: 'You’re signed in to Velora.', variant: 'success' });
    }, 500);
  };

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your workspace to keep your team moving."
      footer={<>New to Velora? <Link to="/register" className="font-medium text-brand hover:underline">Create an account</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email address" error={errors.email}>
          <Input type="email" value={email} invalid={!!errors.email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput value={password} onChange={setPassword} invalid={!!errors.password} autoComplete="current-password" />
        </Field>
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-1.5 text-[11px] text-muted">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-3.5 w-3.5 rounded accent-brand" />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-[11px] font-medium text-brand hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
          Sign in
        </Button>
      </form>
      <div className="mt-4 flex items-start gap-2 rounded-lg border border-line bg-bg/60 px-3 py-2 text-[10.5px] leading-relaxed text-muted">
        <LockKeyhole className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
        Demo credentials are pre-filled. Any valid email and password works.
      </div>
    </AuthLayout>
  );
}

/* --------------------------------- Register -------------------------------- */

export function Register() {
  const { update, state } = useApp();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const strength = form.password.length >= 12 ? 4 : form.password.length >= 8 ? 3 : form.password.length >= 5 ? 2 : form.password.length ? 1 : 0;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Your name is required.';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.';
    if (form.password.length < 8) nextErrors.password = 'Use at least 8 characters.';
    if (!form.terms) nextErrors.terms = 'Please accept the terms to continue.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    window.setTimeout(() => {
      update('profile', { ...state.profile, name: form.name.trim(), email: form.email.trim() });
      setLoading(false);
      navigate('/');
      toast({ title: 'Welcome to Velora', description: 'Your workspace is ready to explore.', variant: 'success' });
    }, 600);
  };

  return (
    <AuthLayout
      title="Create your account"
      description="Start working in a calmer, faster workspace."
      footer={<>Already have an account? <Link to="/login" className="font-medium text-brand hover:underline">Sign in</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full name" error={errors.name}>
          <Input value={form.name} invalid={!!errors.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" autoComplete="name" />
        </Field>
        <Field label="Work email" error={errors.email}>
          <Input type="email" value={form.email} invalid={!!errors.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" autoComplete="email" />
        </Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters.">
          <PasswordInput value={form.password} onChange={(value) => setForm({ ...form, password: value })} invalid={!!errors.password} autoComplete="new-password" />
        </Field>
        {form.password && (
          <div className="flex gap-1">
            {[0, 1, 2, 3].map((index) => (
              <span key={index} className={cn('h-1 flex-1 rounded-full', index < strength ? (strength >= 3 ? 'bg-positive' : 'bg-warning') : 'bg-fg/10')} />
            ))}
          </div>
        )}
        <label className="flex cursor-pointer items-start gap-2 text-[10.5px] leading-relaxed text-muted">
          <input type="checkbox" checked={form.terms} onChange={(event) => setForm({ ...form, terms: event.target.checked })} className="mt-0.5 h-3.5 w-3.5 rounded accent-brand" />
          I agree to the Terms of Service and Privacy Policy.
        </label>
        {errors.terms && <p className="text-[10.5px] font-medium text-negative">{errors.terms}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={loading} rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}

/* ------------------------------ Forgot password ----------------------------- */

export function ForgotPassword() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <AuthLayout title="Check your inbox" description={`We sent a password reset link to ${email}.`} footer={<Link to="/login" className="font-medium text-brand hover:underline">Back to sign in</Link>}>
        <div className="rounded-xl border border-line bg-surface p-5 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 text-brand"><Mail className="h-5 w-5" /></span>
          <p className="mt-3 text-[12.5px] font-medium text-fg">Reset link sent</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">The link expires in 30 minutes. Didn’t get it? Check spam or try again.</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => { setSent(false); toast({ title: 'You can request another link', variant: 'info' }); }}>
            Use a different email
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter the email tied to your account and we’ll send a reset link."
      footer={<Link to="/login" className="inline-flex items-center gap-1 font-medium text-brand hover:underline"><ArrowLeft className="h-3 w-3" /> Back to sign in</Link>}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            setError('Enter a valid email address.');
            return;
          }
          setError('');
          setSent(true);
          toast({ title: 'Reset email sent', description: email, variant: 'success' });
        }}
        className="space-y-4"
      >
        <Field label="Email address" error={error}>
          <Input type="email" value={email} invalid={!!error} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" autoComplete="email" />
        </Field>
        <Button type="submit" variant="primary" size="lg" className="w-full" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>Send reset link</Button>
      </form>
    </AuthLayout>
  );
}

/* ------------------------------- Reset password ----------------------------- */

export function ResetPassword() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <AuthLayout title="Password updated" description="Your new password is ready. Sign in to continue." footer={<Link to="/login" className="font-medium text-brand hover:underline">Back to sign in</Link>}>
        <div className="rounded-xl border border-positive/25 bg-positive/5 p-5 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-positive/10 text-positive"><Check className="h-5 w-5" /></span>
          <p className="mt-3 text-[12.5px] font-medium text-fg">All set</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">Use your new password the next time you sign in.</p>
          <Button variant="primary" size="sm" className="mt-3" onClick={() => navigate('/login')}>Go to sign in</Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Set a new password"
      description="Choose a strong password you haven’t used before."
      footer={<Link to="/login" className="inline-flex items-center gap-1 font-medium text-brand hover:underline"><ArrowLeft className="h-3 w-3" /> Back to sign in</Link>}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const nextErrors: Record<string, string> = {};
          if (password.length < 8) nextErrors.password = 'Use at least 8 characters.';
          if (confirm !== password) nextErrors.confirm = 'Passwords do not match.';
          setErrors(nextErrors);
          if (Object.keys(nextErrors).length) return;
          setDone(true);
          toast({ title: 'Password changed', variant: 'success' });
        }}
        className="space-y-4"
      >
        <Field label="New password" error={errors.password}>
          <PasswordInput value={password} onChange={setPassword} invalid={!!errors.password} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" error={errors.confirm}>
          <PasswordInput value={confirm} onChange={setConfirm} invalid={!!errors.confirm} placeholder="Repeat password" autoComplete="new-password" />
        </Field>
        <div className="flex items-start gap-2 rounded-lg border border-line bg-bg/60 px-3 py-2 text-[10.5px] leading-relaxed text-muted">
          <Users className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
          Use 12+ characters with a mix of letters, numbers and symbols for a strong password.
        </div>
        <Button type="submit" variant="primary" size="lg" className="w-full">Update password</Button>
      </form>
    </AuthLayout>
  );
}
