# Sumu hijab platform

Arabic (RTL) storefront + admin for the Sumu hijab brand (Egypt). **Always reply to the user in Egyptian Arabic — every message, no exceptions** (code/commands stay English).

## Where things are
- `web/` — Laravel 12 + Inertia + React (TypeScript) + Tailwind + shadcn/ui. SQLite locally, MySQL on the shared host.
- `docs/NOW.md` — **read this first and only this** at session start: next step, ordered plan, owner rules, how to run, and a table of where every detail lives. Update it and commit after every step.
- Everything else is on-demand — open only the section you need, never whole files up front:
  - `docs/HANDOFF.md` — detailed reference (tech, permissions, dashboard, specs of upcoming items).
  - `docs/DECISIONS.md` — decisions and why.
  - `docs/BRAND.md` — brand & design system (read before design work).
  - `docs/archive/` — finished-work history; `Grep` it, don't read it.
- Find code with `Grep`/`Glob` in `web/`; don't read whole folders.
- `Customer Data - Ver. 1.9.xlsx` — source data. Contains real customer PII: never commit, never send anywhere.
- `sumu.pdf` — original proposal (scope reference).

## Commands (run inside `web/`)
- `composer run dev` — dev server (Laravel + Vite)
- `php artisan migrate:fresh --seed` — reset DB with products
- `php artisan test` — tests
- `npm run build` — production assets (uploaded to shared hosting)

## Rules
- No separate REST API: controllers return Inertia pages; forms post to web routes.
- Money in EGP as integers. Order totals = sum(price × qty) − discount + shipping. Snapshot price & cost on order_items.
- All UI text Arabic, `dir="rtl"`, mobile-first.
- Model per task: Haiku = mechanical, Sonnet = pages/CRUD, Opus = schema/review.
- Quality bar: senior-expert code and design. Audience is ~all mobile: design and verify at 375px first.
- Ask the user before spending effort on heavy media (images/video/animation).
