# Velora · Free SaaS Dashboard Template

A free, open-source **SaaS dashboard template** built with **React, TypeScript and Tailwind CSS**. Velora includes 20+ fully designed pages for analytics, billing, CRM, project management, tasks, team management, reports, integrations, settings and authentication — ready to download, customize and connect to your backend.

**Live demo:** [jawadiftikhar-dev.github.io/velora-saas-dashboard](https://jawadiftikhar-dev.github.io/velora-saas-dashboard/)

> Looking for a **free admin dashboard** or **React dashboard template** you can actually ship? Clone this repo, run `npm install`, and start building. No paid components, no locked pages.

## Hire me

Do you want a **fully customized dashboard**, a complete website with integrations, premium design, or help making this project yours? I'm available for freelance and contract work.

- **Website & contact:** [jawadiftikhar.com/contact](https://www.jawadiftikhar.com#contact)
- **Email:** [hello@jawadiftikhar.com](mailto:hello@jawadiftikhar.com)
- **WhatsApp:** [+92 307 698 7496](https://wa.me/923076987496)
- **All my projects:** [jawadiftikhar.com/projects](https://www.jawadiftikhar.com/projects)

## What's inside

- **20+ routes:** Overview, Analytics, Projects + detail, Tasks (Kanban, list, calendar), Customers + detail, Billing, Products, Team, Notifications, Messages, Reports, Integrations, Help Center, Profile, Settings, auth screens, 404 and error pages.
- **Design system:** semantic color tokens, light/dark themes, customizable accent, consistent spacing, typography, shadows and motion.
- **Persistent demo data:** CRUD for projects, tasks, customers, invoices, products, members, reports, conversations and integrations via `localStorage`.
- **Advanced tables:** search, sorting, pagination, column visibility, multi-select, bulk actions and CSV export.
- **Real interactions:** drag-and-drop Kanban, command palette (`Ctrl/Cmd + K`), date-range filters, modals, drawers, toasts, confirmations, CSV import and empty/loading/error states.
- **Auth screens:** login, register, forgot password and reset password.
- **Quality:** responsive from mobile to ultrawide, keyboard accessible, WCAG-minded contrast, Lighthouse 100s on audited routes, strict TypeScript.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router · Recharts · Lucide icons.

## Download & run

```bash
git clone https://github.com/jawadiftikhar-dev/velora-saas-dashboard.git
cd velora-saas-dashboard
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run typecheck
```

Node 18+ is recommended (developed on Node 24).

## Demo access

Authentication is front-end only. The login form is pre-filled with demo credentials; any valid email and password works and takes you to the dashboard.

## Project structure

```
src/
├── components/
│   ├── layout/        # App shell, sidebar, topbar, command palette
│   ├── modals/        # Reusable entity create/edit modals
│   └── ui/            # Design-system primitives, overlays, charts, tables, Kanban
├── data/seed.ts       # Realistic interconnected sample workspace
├── lib/utils.ts       # Formatting, CSV, storage and helper utilities
├── pages/             # One module per route (+ auth and settings sections)
├── store/             # Persistent app store and toast provider
├── types.ts           # Shared domain models
├── App.tsx            # Routing (lazy loaded pages)
└── main.tsx           # Entry point
```

## Customize it

- Design tokens live in `src/index.css` and `tailwind.config.js`.
- Seed data lives in `src/data/seed.ts`.
- Global state lives in `src/store/AppStore.tsx`.
- Every page is a standalone module in `src/pages/`.

## Persistence

- Workspace data: `velora-state-v1`
- Theme: `velora-theme`
- Sidebar, saved views and security/session preferences use their own `localStorage` keys.

Reset everything from **Settings → Workspace → Reset demo data**, or clear site storage in your browser.

## Deployment

The demo is deployed to GitHub Pages under `/velora-saas-dashboard/`. Set `VITE_BASE_PATH=/velora-saas-dashboard/` when building for a subpath; the router reads Vite's `BASE_URL` automatically. A `404.html` fallback keeps deep links working on static hosts.

## Quality

- **Lighthouse** on audited routes: Accessibility **100**, Best Practices **100**, SEO **100**.
- Strict TypeScript with `noUnusedLocals` / `noUnusedParameters`; run `npm run typecheck` anytime.
- Semantic landmarks, associated form labels, named controls and progress bars, focus-trapped dialogs, `prefers-reduced-motion` support and keyboard-first flows.
- Lightweight accessible SVG donut charts, lazy-loaded routes and code-split page bundles.
- Metadata, Open Graph tags, JSON-LD structured data, web manifest, favicon and `robots.txt` included.

## License

MIT © 2026 [Jawad Iftikhar](https://www.jawadiftikhar.com). Free to use, modify and distribute. Attribution is appreciated but not required.
