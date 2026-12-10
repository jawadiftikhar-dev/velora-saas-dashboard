import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Code2,
  CreditCard,
  FileText,
  Mail,
  Plug,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useApp } from '@/store/AppStore';
import { useToast } from '@/store/ToastProvider';
import { cn } from '@/lib/utils';
import { Button, Card, CardHeader, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/feedback';
import { PageHeader } from '@/components/ui/PageHeader';

const categories: Array<{ name: string; icon: LucideIcon; description: string }> = [
  { name: 'Getting started', icon: Rocket, description: 'Set up your workspace and first project' },
  { name: 'Account & billing', icon: CreditCard, description: 'Plans, payments and invoices' },
  { name: 'Workspace', icon: Building2, description: 'Members, roles and customization' },
  { name: 'Security', icon: ShieldCheck, description: 'Passwords, 2FA and sessions' },
  { name: 'Integrations', icon: Plug, description: 'Connect the tools you use' },
  { name: 'API & developers', icon: Code2, description: 'Keys, SDKs and webhooks' },
];

interface Article {
  id: string;
  category: string;
  title: string;
  summary: string;
  body: string[];
}

const articles: Article[] = [
  {
    id: 'a_invite',
    category: 'Getting started',
    title: 'Invite your team to Velora',
    summary: 'Add teammates, choose their role and manage pending invitations.',
    body: [
      'Open Team from the sidebar and choose Invite member. Enter the person’s name and work email, pick a role (Admin, Member or Viewer) and select their department. They will receive an invitation email with a secure sign-up link.',
      'Pending invitations appear under the Pending invites tab, where you can resend or revoke them. Roles can be changed later from the members table, and seat usage is visible in Billing.',
    ],
  },
  {
    id: 'a_project',
    category: 'Getting started',
    title: 'Create your first project',
    summary: 'Projects group tasks, people and budgets around a shared outcome.',
    body: [
      'Press New project on the Projects page, give it a clear name, and set an owner, target date and team. Tags make projects easier to find later, and the accent color is used across cards and charts.',
      'Once created, open the project to add tasks, review milestones and track spend. Every project has its own activity timeline so context stays in one place.',
    ],
  },
  {
    id: 'a_subscription',
    category: 'Account & billing',
    title: 'Manage your subscription',
    summary: 'Upgrade, downgrade or cancel from the Billing page.',
    body: [
      'Billing & subscriptions shows your current plan, renewal date and usage. Choose a plan card to switch plans; changes are prorated and confirmed before they apply.',
      'Downgrades and cancellations take effect at the end of the current billing period, so paid features remain available until then. Your invoice history is never deleted.',
    ],
  },
  {
    id: 'a_invoices',
    category: 'Account & billing',
    title: 'Download invoices and receipts',
    summary: 'Every invoice is available as a downloadable file.',
    body: [
      'Go to Billing and scroll to the invoice table. Use the download icon on any row to save that invoice, or export the entire table as CSV for your finance team.',
      'If you need a receipt for a specific payment, search by invoice number. Past invoices remain accessible even after a plan changes.',
    ],
  },
  {
    id: 'a_roles',
    category: 'Workspace',
    title: 'Configure roles and permissions',
    summary: 'Understand what Owners, Admins, Members and Viewers can do.',
    body: [
      'Owners have full control including billing and workspace deletion. Admins manage people, settings and all projects. Members create and edit work, while Viewers have read-only access.',
      'Open Team → Roles & permissions to see the full capability matrix. Role changes apply immediately and are recorded in the member’s profile panel.',
    ],
  },
  {
    id: 'a_dashboard',
    category: 'Workspace',
    title: 'Customize your dashboard',
    summary: 'Choose which widgets appear on your Overview.',
    body: [
      'On Overview, click Customize to show or hide key metrics, the revenue chart, traffic sources, activity, projects, tasks and performance. The layout reflows automatically.',
      'Widget preferences are saved per browser. Color accents and density can be adjusted in Settings → Preferences.',
    ],
  },
  {
    id: 'a_2fa',
    category: 'Security',
    title: 'Enable two-factor authentication',
    summary: 'Add an extra layer of protection to your account.',
    body: [
      'In Settings → Security, enable two-factor authentication and confirm with your account password. Use an authenticator app such as 1Password or Google Authenticator.',
      'Keep recovery codes somewhere safe. If you lose your authenticator, an Owner or Admin can help reset access for workspace members.',
    ],
  },
  {
    id: 'a_sessions',
    category: 'Security',
    title: 'Review active sessions',
    summary: 'See where your account is signed in and revoke access.',
    body: [
      'Settings → Security lists every active session with device, location and last activity. Revoke anything you don’t recognize; the user is signed out instantly.',
      'Signing out of a session cannot be undone, but you can always sign in again with your password and 2FA.',
    ],
  },
  {
    id: 'a_slack',
    category: 'Integrations',
    title: 'Connect Slack notifications',
    summary: 'Route Velora activity into the channels your team watches.',
    body: [
      'Open Integrations, find Slack and choose Connect. Authorize the workspace, then pick which events (mentions, project updates, billing) should post to which channels.',
      'You can disconnect at any time from the integration panel. Existing Slack messages stay in Slack; Velora simply stops sending new ones.',
    ],
  },
  {
    id: 'a_apikey',
    category: 'API & developers',
    title: 'Create your first API key',
    summary: 'Authenticate scripts and integrations against the Velora API.',
    body: [
      'Go to Settings → Security → API keys and create a key with a descriptive name. Copy it immediately: the full key is only shown once.',
      'Use the key as a bearer token in the Authorization header. Rotate keys regularly and revoke any key you no longer need. Requests are rate-limited per plan.',
    ],
  },
];

const faqs = [
  {
    q: 'How many team members can I invite?',
    a: 'It depends on your plan: Free includes 3 seats, Pro and Business include 10, and Enterprise is custom. You can see seat usage on the Billing page and invite more people after upgrading.',
  },
  {
    q: 'Can I change my plan later?',
    a: 'Yes. Plans can be changed at any time from Billing → Plans. Upgrades apply immediately with proration, while downgrades take effect at the end of the current billing period.',
  },
  {
    q: 'Does Velora support SSO?',
    a: 'SAML-based single sign-on is available on the Enterprise plan, along with SCIM provisioning. Contact your account manager to configure it.',
  },
  {
    q: 'Where is my data stored?',
    a: 'Workspace data is encrypted in transit and at rest, hosted in SOC 2-certified data centers. Enterprise customers can request custom data residency and retention policies.',
  },
  {
    q: 'Can I export my data?',
    a: 'Absolutely. Tables export to CSV, reports can be downloaded as files, and Owners can request a complete workspace export from Settings → Workspace.',
  },
];

export default function Help() {
  const { state } = useApp();
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [openArticle, setOpenArticle] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contact, setContact] = useState({ topic: 'Technical issue', subject: '', message: '' });
  const [contactErrors, setContactErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory = category === 'All' || article.category === category;
      const matchesQuery = !q || `${article.title} ${article.summary} ${article.body.join(' ')} ${article.category}`.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  const countFor = (name: string) => (name === 'All' ? articles.length : articles.filter((article) => article.category === name).length);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help center"
        description="Guides, answers and a direct line to our support team."
        actions={
          <Button variant="secondary" leftIcon={<Mail className="h-3.5 w-3.5" />} onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
            Contact support
          </Button>
        }
      />

      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />
        <div className="relative mx-auto max-w-2xl px-5 py-8 text-center sm:py-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-medium text-muted">
            <Sparkles className="h-3 w-3 text-brand" /> {articles.length} guides · updated this week
          </span>
          <h2 className="mt-3 text-lg font-semibold tracking-tight text-fg sm:text-xl">How can we help?</h2>
          <p className="mt-1 text-[12px] text-muted">Search guides or browse a topic below.</p>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search articles, e.g. “invite team”"
              aria-label="Search help articles"
              className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-10 text-[13px] text-fg shadow-sm outline-none transition placeholder:text-faint focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            {query && (
              <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-faint hover:text-fg">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            {['Billing', 'Roles', 'API keys', 'Integrations'].map((term) => (
              <button key={term} onClick={() => setQuery(term)} className="rounded-full border border-line bg-surface px-2.5 py-1 text-[10.5px] font-medium text-muted transition-colors hover:border-brand/30 hover:text-brand">
                {term}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {categories.map((entry) => {
          const Icon = entry.icon;
          const active = category === entry.name;
          return (
            <button
              key={entry.name}
              onClick={() => {
                setCategory(active ? 'All' : entry.name);
                document.getElementById('articles')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className={cn(
                'rounded-xl border bg-surface p-3 text-left shadow-card transition-all hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-pop',
                active ? 'border-brand/50 ring-1 ring-brand/20' : 'border-line',
              )}
            >
              <span className={cn('flex h-7 w-7 items-center justify-center rounded-lg', active ? 'bg-brand text-white' : 'bg-brand/10 text-brand')}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              <p className="mt-2 text-[11.5px] font-semibold text-fg">{entry.name}</p>
              <p className="mt-0.5 text-[9.5px] leading-snug text-faint">{countFor(entry.name)} articles</p>
            </button>
          );
        })}
      </div>

      <div id="articles" className="grid scroll-mt-20 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title={category === 'All' ? 'All articles' : category}
            description={query ? `${filtered.length} results for “${query}”` : 'Browse the most helpful guides'}
            action={
              (category !== 'All' || query) ? (
                <Button variant="ghost" size="sm" onClick={() => { setCategory('All'); setQuery(''); }}>Clear</Button>
              ) : undefined
            }
          />
          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title="No articles found"
              description="Try a broader search term or contact our support team."
              action={<Button variant="secondary" size="sm" onClick={() => { setQuery(''); setCategory('All'); }}>Reset filters</Button>}
            />
          ) : (
            <div className="divide-y divide-line">
              {filtered.map((article) => {
                const open = openArticle === article.id;
                return (
                  <div key={article.id}>
                    <button
                      onClick={() => setOpenArticle(open ? null : article.id)}
                      aria-expanded={open}
                      className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-fg/[0.02]"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-fg/[0.04] text-muted"><FileText className="h-3.5 w-3.5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] font-medium text-fg">{article.title}</span>
                        <span className="mt-0.5 block text-[10.5px] text-muted">{article.summary}</span>
                        <span className="mt-1 inline-block rounded bg-fg/[0.04] px-1.5 py-0.5 text-[9px] text-faint">{article.category}</span>
                      </span>
                      <ChevronDown className={cn('mt-1 h-3.5 w-3.5 shrink-0 text-faint transition-transform', open && 'rotate-180')} />
                    </button>
                    {open && (
                      <div className="animate-slide-up space-y-2 border-t border-line bg-bg/40 px-4 py-3.5 pl-14">
                        {article.body.map((paragraph, index) => (
                          <p key={index} className="text-[11.5px] leading-relaxed text-muted">{paragraph}</p>
                        ))}
                        <div className="pt-1">
                          <Button variant="ghost" size="sm" onClick={() => { setContact({ ...contact, subject: article.title }); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}>
                            Was this helpful? Contact support
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card id="contact" className="scroll-mt-20">
            <CardHeader title="Contact support" description="We usually reply within 4 hours" />
            <form
              className="space-y-3 p-4"
              onSubmit={(event) => {
                event.preventDefault();
                const errors: Record<string, string> = {};
                if (!contact.subject.trim()) errors.subject = 'Add a short subject.';
                if (contact.message.trim().length < 10) errors.message = 'Tell us a bit more (10+ characters).';
                setContactErrors(errors);
                if (Object.keys(errors).length) return;
                toast({ title: 'Message sent', description: 'Our support team will get back to you by email.', variant: 'success' });
                setContact({ topic: 'Technical issue', subject: '', message: '' });
              }}
            >
              <Field label="Topic">
                <Select value={contact.topic} onChange={(event) => setContact({ ...contact, topic: event.target.value })}>
                  {['Technical issue', 'Billing question', 'Account access', 'Feature request', 'Something else'].map((topic) => <option key={topic}>{topic}</option>)}
                </Select>
              </Field>
              <Field label="Subject" error={contactErrors.subject}>
                <Input value={contact.subject} invalid={!!contactErrors.subject} onChange={(event) => setContact({ ...contact, subject: event.target.value })} placeholder="Briefly describe the issue" />
              </Field>
              <Field label="Message" error={contactErrors.message}>
                <Textarea rows={4} value={contact.message} onChange={(event) => setContact({ ...contact, message: event.target.value })} placeholder="What happened? Include steps to reproduce if relevant." />
              </Field>
              <Button type="submit" variant="primary" className="w-full">Send message</Button>
              <p className="text-center text-[9.5px] text-faint">
                Replying to <span className="text-muted">{state.profile.email}</span>
              </p>
            </form>
          </Card>

          <Card>
            <CardHeader title="System status" action={<span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-positive"><span className="h-1.5 w-1.5 rounded-full bg-positive" /> Operational</span>} />
            <div className="divide-y divide-line">
              {['Web app', 'API', 'Integrations', 'Billing'].map((service) => (
                <div key={service} className="flex items-center justify-between px-4 py-2 text-[11px]">
                  <span className="text-muted">{service}</span>
                  <span className="flex items-center gap-1 text-positive"><CheckCircle2 className="h-3 w-3" /> Operational</span>
                </div>
              ))}
            </div>
            <div className="border-t border-line px-4 py-2.5 text-[10px] text-faint">99.98% uptime over the last 90 days</div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="Frequently asked questions" description="Quick answers to the things teams ask most" />
        <div className="divide-y divide-line">
          {faqs.map((faq, index) => {
            const open = openFaq === index;
            return (
              <div key={faq.q}>
                <button onClick={() => setOpenFaq(open ? null : index)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-fg/[0.02]">
                  <span className="text-[12px] font-medium text-fg">{faq.q}</span>
                  <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-faint transition-transform', open && 'rotate-180')} />
                </button>
                {open && <p className="animate-slide-up px-4 pb-3.5 text-[11.5px] leading-relaxed text-muted">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
