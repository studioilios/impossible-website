# Impossible AI Website

Marketing site for the Impossible AI fitness app. Next.js on Netlify, with Supabase for data.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Pages

| Path | What |
|---|---|
| `/impossible-ai` | Home |
| `/impossible-ai/about` | About |
| `/impossible-ai/careers` | Careers form |
| `/impossible-ai/contact` | Contact form and channels |
| `/impossible-ai/support` | Help, account deletion, contact form |
| `/access` | Private analytics, messages and careers |

## Backend

| Part | File |
|---|---|
| Database | `supabase/schema.sql` |
| Contact form | `app/api/contact/route.ts` |
| Careers form | `app/api/careers/route.ts` |
| Queue | `app/impossible-ai/_ia/lib/server/queue.ts` |
| Queue retry job | `netlify/functions/drain-outbox.mts` |
| Page tracking | `netlify/edge-functions/track.ts` |
| Admin | `app/access/`, `app/api/access/` |

Setup steps are in `docs/SETUP.md`. The plan is in `docs/PLAN.md`.
