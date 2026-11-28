# 1. Product overview — Little Muslim Academy / أكاديمية المسلم الصغير

## Mission

A calm, child-safe, Arabic-first e-learning platform teaching fully-vocalized Islamic lessons to children aged 3–12. Parents buy courses, create private child profiles, and hand the device to the child in a locked "kid mode".

## Non-negotiable product rules

1. **Arabic is the educational language.** `ar` content is canonical and must retain full tashkeel. English/French are interface languages and optional subtitle tracks only — never replacement narration or scripts.
2. **No unreviewed religious content goes live.** Publication is only possible through `App\Domain\Catalog\PublishGuard`, which requires linguistic, Islamic and educational approval on every lesson.
3. **Children have no credentials.** No child email, no child password, no public child profile, no chat, no ads.
4. **No fake payments.** Enrolments are created only by `PaymentService::markPaid()` after an amount/currency-verified payment, or by an explicit admin verification action.
5. **Server-side authorization.** All role and ownership checks live in policies, gates and middleware — never only in the UI.

## MVP scope

- One 30-lesson / 6-module course skeleton: *My First Islam* (seeded as unpublished drafts).
- Four products (one active single-course product; bundle/family products seeded inactive pending catalogue/seat enforcement).
- Public site (home, courses, pricing, free lessons, blog, FAQ, contact, legal, certificate verification).
- Parent area (children, enrolments, orders, certificates, settings, kid-mode gate).
- Child area (dashboard, course, lesson, quiz, badges, certificates).
- Admin console (courses, curriculum, quizzes, reviews, products, coupons, orders, users, certificates, reports, audit, settings).

## Four UI shells

| Shell | Route prefix | Layout file | Default locale |
|---|---|---|---|
| Public | `/` | `resources/js/layouts/public-layout.tsx` | `en` (switchable) |
| Parent | `/parent`, `/cart`, `/checkout`, `/orders` | `resources/js/layouts/parent-layout.tsx` | user preference |
| Child | `/learn` | `resources/js/layouts/child-layout.tsx` | `ar`, RTL |
| Admin | `/admin` | `resources/js/layouts/admin-layout.tsx` | `en` |

The shell is selected centrally in `resources/js/app.tsx` by Inertia page-component name prefix.

## Out of scope for MVP

Native mobile apps, live classes, community/chat features, school SSO, DRM, automatic recurring billing, and automatic refund payouts. See `19-roadmap.md`.
