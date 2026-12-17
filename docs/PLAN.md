# Impossible AI Website Planning Sheet

## 1. Project Definition

**What we are building**

1. Real store links: Google Play live, App Store shown as coming soon.
2. A LinkedIn link in the footer and on the About and Contact pages.
3. New About, Careers and Contact pages.
4. Working contact and careers forms that save to Supabase.
5. A secure queue that sends Gmail emails and Discord alerts, with retries.
6. Private analytics at `/access`, behind a password stored in env.
7. Security headers, spam protection and rate limits.
8. Smaller images so the free plan lasts longer.

**Out of scope**

1. Any change to the existing design.
2. Team names or photos on the About page.
3. Investment news.
4. Resume file uploads. Careers takes links only.
5. A waitlist, because the app is now open to everyone.

## 2. Phased Architecture

| Phase | Name | Result |
|---|---|---|
| 1 | Cleanup | Unused code and images removed, PNG files converted to WebP |
| 2 | Links | Store, LinkedIn and partner links wired everywhere |
| 3 | Pages | About, Careers, Contact, 404, sitemap and robots |
| 4 | Data | Supabase tables, rate limit, queue and analytics functions |
| 5 | Forms | Contact and careers APIs with Turnstile, honeypot and limits |
| 6 | Queue | Outbox table, instant send after a form, plus a retry job every 10 minutes |
| 7 | Analytics | Edge tracker with city, country, page and time on page |
| 8 | Access | Password login, signed cookie, dashboard with charts |
| 9 | Security | CSP, HSTS, frame block, no powered by header |

## 3. Task Execution Matrix

| Phase | Tasks | Needs | Depends on | Goal |
|---|---|---|---|---|
| 1 | Delete `components/`, `assets/`, `motion.d.ts`, template SVGs; convert images | None | None | Smaller repo and pages |
| 2 | Update `site.ts`, header, hero, footer, Get Started, Gamification | Store and LinkedIn URLs | 1 | No dead buttons |
| 3 | Add pages, title template, metadata, sitemap | None | 2 | Full company site |
| 4 | Run `supabase/schema.sql` | Supabase project | None | Storage ready |
| 5 | `/api/contact`, `/api/careers` | Turnstile keys | 4 | Safe forms |
| 6 | `queue.ts`, `/api/jobs/drain`, Netlify scheduled function | Gmail app password, Discord webhook, `CRON_SECRET` | 4, 5 | Nothing gets lost |
| 7 | `netlify/edge-functions/track.ts`, `Tracker.tsx` | Supabase key in Netlify env | 4 | Visitor data |
| 8 | `/access`, login, stats, entries | `ACCESS_PASSWORD`, `ACCESS_SECRET` | 4, 7 | Private dashboard |
| 9 | `next.config.ts` headers | None | 3 | Hardened site |

## 4. Path to Completion

**Start**

Follow `docs/SETUP.md` from top to bottom.

**Test each phase**

1. Pages: open every link in the header, footer and mobile menu.
2. Forms: send one contact message and one careers profile. Check Gmail and Discord.
3. Queue: in Supabase, `web_outbox` rows should become `done`. Rows with an error retry by themselves.
4. Analytics: browse a few pages, then open `/access`.
5. Security: run your URL on securityheaders.com.

**Move between phases**

Each phase deploys on its own. If one fails, the others still work.

**Finish**

1. Add the App Store link in `site.ts` when iOS goes live. The badge turns on by itself.
2. Swap the Gmail address when you buy a domain.

## How it handles traffic on the free plan

1. Every marketing page is prebuilt and served from the Netlify CDN. No server runs for a page view.
2. Only forms and tracking hit a function.
3. Tracking runs at the edge, does one database call, and is limited to 120 events a minute per visitor IP.
4. Forms are limited per IP and per email, and checked by Turnstile before touching the database.
5. Email and Discord sends go through the queue, so a traffic spike or a Gmail hiccup never loses a message.
6. Images went from 7.2 MB to 0.6 MB, so bandwidth lasts about 10 times longer.
