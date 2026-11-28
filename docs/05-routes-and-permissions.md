# 5. Routes and permissions

Route files are registered in `bootstrap/app.php` and split by shell. Run `php artisan route:list` for the authoritative list (~116 routes).

## Route prefixes

| File | Prefix | Guard / middleware | Notes |
|---|---|---|---|
| `web.php` | `/` | `auth`, `verified` for dashboard | also locale switch and signed media URLs |
| `public.php` | `/` | guest allowed | catalogue, pricing, free lessons, blog, legal, contact, certificate verify |
| `parent.php` | `/parent`, `/cart`, `/checkout`, `/orders` | `auth`, `verified` | parent owns children/orders |
| `child.php` | `/learn` | `auth`, `verified`, `child.mode` | requires active child in session |
| `admin.php` | `/admin` | `auth`, `verified`, `role:super_admin|admin|instructor` | further checks in controllers/policies |
| `webhooks.php` | `/webhooks` | signature (gateway-specific) | reserved for future gateway events |

## Granular permissions (`RolesAndPermissionsSeeder`)

```
course.create, course.update, course.delete, course.publish,
content.review.linguistic, content.review.islamic, content.review.educational,
order.update, order.refund, settings.update, user.manage
```

| Role | Permissions |
|---|---|
| `super_admin` | all |
| `admin` | all |
| `instructor` | `course.create`, `course.update`, `content.review.educational` |
| `parent` | none globally; ownership enforced by policies |

## Policies and gates

- `CoursePolicy` — staff create/update/publish; parents may read enrolled courses only.
- `ChildProfilePolicy` — parent owns the child; staff read-only for support.
- `OrderPolicy` — parent sees own orders; staff manage.
- `EnrollmentPolicy` — parent manages enrolments for own children.
- `CertificatePolicy` — parent downloads own child's certificate; public verification is code-based and masks the name.

Additional gates/rate limiters registered in `AppServiceProvider`: `playback`, `quiz-submit`, `contact`.

## Authorization posture

- Every mutating controller first calls `authorize()` or `abort_unless(...)`.
- UI hiding of buttons is cosmetic only.
- `child.mode` middleware prevents a parent session from silently acting as an arbitrary child; switching children requires an explicit POST from the parent area.
