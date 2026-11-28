# 2. Phase 0 audit (condensed)

The full pre-build audit covered 20 areas: product goals, audience, languages, roles, content pipeline, video delivery, commerce, child safety, data model, hosting, QA, and delivery sequencing. The decisions that shaped the implementation are recorded here.

## Decisions taken

| # | Topic | Decision |
|---|---|---|
| 1 | Stack | Laravel 13 + React starter kit (Fortify, 2FA, passkeys), Inertia 3, React 19, TypeScript, Tailwind 4 |
| 2 | Database | MySQL 8.4 locally; portable schema (avoid MySQL-only `CHECK` constraints) |
| 3 | Video | YouTube unlisted embeds, prototype only, behind `VideoProvider` abstraction |
| 4 | Payments | `PaymentGateway` abstraction + `ManualGateway` with admin verification; sandbox gateway blocked in production |
| 5 | Default public locale | English; child shell forced Arabic |
| 6 | Hosting | Shared cPanel, PHP ≥ 8.3, database queue, cron `queue:work --stop-when-empty` |
| 7 | Content | 30 draft lessons seeded; never auto-published |
| 8 | Tests | PHPUnit (starter-kit default), not Pest |

## Principal risks found

- **Religious content risk:** a WordPress-style "publish" button would allow unreviewed material. Mitigated by `PublishGuard` (see `07-content-review-and-publishing.md`).
- **Video protection risk:** unlisted YouTube is *not* access control. Authorisation is enforced server-side before a playback URL is issued, but the URL itself is shareable. Documented to operators and parents in the UI; migrate to a signed/DRM provider for production (see `09-video-delivery.md`).
- **Payment fraud risk:** client-side "success" callbacks are meaningless. Mitigated by order locking, amount/currency checks, idempotency, and admin verification.
- **Child privacy risk:** public profiles, emails and chat are structurally absent — not merely hidden in CSS.
- **Shared-hosting risk:** no Redis/Horizon/Soketi assumptions; queues and sessions use the database.

## Hosting facts still to confirm with the provider

- PHP version ≥ 8.3 (Laravel 13 requires `php ^8.3`).
- MySQL/MariaDB version and `utf8mb4` support.
- SSH + Composer availability (otherwise deploy prebuilt vendor directory).
- Cron every minute for `php artisan schedule:run` / `queue:work`.
- HTTPS and allowed external embed domains (YouTube nocookie).

Work has proceeded on standard cPanel/PHP 8.3/MySQL 8 assumptions rather than blocking on these answers.
