# Sumu hijab platform

Arabic (RTL) storefront + admin for the Sumu hijab brand (Egypt). Reply to the user in Egyptian Arabic.

## Where things are
- `web/` — Laravel 12 + Inertia + React (TypeScript) + Tailwind + shadcn/ui. MySQL (XAMPP locally).
- `docs/PROGRESS.md` — **read first**: checklist + the exact next step. Update it and commit after every step.
- `docs/DECISIONS.md` — decisions and why.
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
