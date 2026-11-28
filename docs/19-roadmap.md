# 19. Roadmap

## Phase 0 — Audit ✅
Requirements, risk register, ERD, role matrix, hosting assumptions, 7 decisions recorded (`02-phase-0-audit.md`).

## Phase 1 — Foundation ✅
Starter kit, Laravel 13 + Inertia 3 + React 19 + Tailwind 4, permissions, mPDF, MySQL, route split, shared props, policies.

## Phase 2 — Domain ✅
~50 models and migrations, services for access/progress/certificates/quiz/cart/order/payment/publish-guard, video abstraction, settings repository, audit.

## Phase 3 — Seed data ✅
Eight seeders; 30 draft lessons; roles, age groups, products, badges, marketing content, demo users.

## Phase 4 — Backend QA ✅
Nine platform test classes; final full suite 88/88 passing (276 assertions), starter-kit suites green.

## Phase 5 — Frontend (this phase)
Four shells, i18n/RTL, design tokens, all public/parent/child/commerce/admin pages, then full `npm run build` and `php artisan test`.

## Phase 6 — Documentation & handover (this phase)
19 docs in `docs/`, verification of certificate PDF Arabic shaping, final test/build run, fresh git history.

## Post-MVP (not yet implemented)

| Item | Why |
|---|---|
| Bunny Stream / signed video URLs | Replace prototype YouTube delivery; real access control |
| Online payment gateway (Stripe/PayPal) | Automated verification with signed webhooks |
| Bundle/family seat enforcement | Current bundle products seeded inactive |
| School/institution accounts & SSO | Different buyer and seat model |
| Mobile apps / offline downloads | Parent request pipeline |
| Community features | Requires much stronger child-safety moderation |
| Automated review reminders & SLA dashboards | Scale the content pipeline |

## Definition of done for MVP

- All tests green and production build succeeds.
- No published religious content without three approvals.
- No enrolment without verified payment.
- No child credentials, public profiles, chat or ads.
- Four shells responsive, accessible, RTL-correct.
- Docs match code.
