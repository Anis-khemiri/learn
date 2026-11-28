# 3. Architecture

## Layers

```
routes/                 web.php, public.php, parent.php, child.php, admin.php, webhooks.php
app/Http/Controllers/   Public/, Parent/, Child/, Commerce/, Admin/, Settings/
app/Domain/             Catalog, Assessment, Commerce, Identity, Learning, Media, Settings
app/Models/             ~50 Eloquent models; translations via HasTranslations
app/Policies/           Course, ChildProfile, Order, Enrollment, Certificate
app/Support/            Arabic, Money, Audit, ChildSession, Presenters/
resources/js/           Inertia React pages + four layouts + shared lma components
```

## Request flow (example: child opens a lesson)

1. `child.mode` middleware verifies an active child session belongs to the authenticated parent.
2. `Child\LessonController` loads the lesson with translations and video.
3. `AccessService::ensureLessonAccess()` checks lesson publication, preview flag, and active enrolment.
4. `VideoManager` resolves the configured provider and issues a playback URL for the authorised child.
5. Inertia renders `child/lesson` inside `ChildLayout` (Arabic/RTL).

## Domain services (single source of truth)

| Service | Responsibility |
|---|---|
| `AccessService` | Enrolment and lesson/quiz visibility |
| `EnrollmentService` | Enrolment creation/revocation rules |
| `ProgressService` | Server-side lesson/course completion; only published lessons count |
| `CertificateService` | Certificate issue, verification code, revocation, PDF payload |
| `QuizGrader` | Grading, pass threshold, `clientPayload()` that never leaks `is_correct` |
| `CartService`, `OrderService` | Cart totals, coupons, order creation |
| `PaymentService` | Verified payment, enrolment granting, refunds |
| `PublishGuard` | The only publish path; content review + tashkeel + video gates |
| `ContentQualityReport` | Admin-facing quality metrics |
| `SettingsRepository` | DB-backed settings with config fallbacks |
| `VideoManager` / providers | Playback URL and subtitle tracks abstraction |
| `ChildSession` | Active child stored in parent session |

## Frontend

- Inertia v3 resolves layouts centrally from the page name (`app.tsx`).
- `resources/js/lib/i18n.ts` provides `useI18n()` with ar/en/fr dictionaries.
- `resources/js/components/lma/*` are shared platform primitives (cards, badges, progress, forms, video).
- `resources/js/components/ui/*` are the starter-kit shadcn-style primitives.
- Wayfinder-generated `resources/js/routes` and `actions` are kept; plain href strings are also used where simpler.

## Background work

No Redis/Horizon. The queue connection is the database; shared hosting uses a cron-driven `queue:work --stop-when-empty`. Mail is queued where appropriate and logged locally in development.
