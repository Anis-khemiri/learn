# 15. Deployment (shared cPanel)

## Host requirements

- PHP **8.3+** (Laravel 13 requires `php ^8.3`) with `mbstring`, `intl`, `gd`, `pdo_mysql`, `curl`, `zip`, `bcmath`.
- MySQL/MariaDB with `utf8mb4`.
- SSH access recommended. If unavailable, upload a prebuilt `vendor/` directory.
- HTTPS enabled. Cron every minute.

## Steps

1. Create database + user; import code and set `public/` as document root.
2. Copy `.env.example` → `.env`; set `APP_ENV=production`, `APP_URL`, DB credentials, `APP_KEY` via `php artisan key:generate`.
3. Configure `LMA_*` settings (brand, support email, currency, payment gateway). Keep `LMA_REQUIRE_CONTENT_REVIEWS=true`.
4. `composer install --no-dev --optimize-autoloader` (locally, then upload vendor if no SSH).
5. `php artisan migrate --force` then `php artisan db:seed --class=RolesAndPermissionsSeeder --force` (and other seeders only for a demo). **Do not seed demo users in production.**
6. `npm ci && npm run build` locally; upload `public/build`.
7. `php artisan config:cache && php artisan route:cache && php artisan view:cache && php artisan event:cache`.
8. Set storage permissions: `storage/` and `bootstrap/cache/` writable by PHP.
9. Cron: `* * * * * cd /path/to/app && php artisan schedule:run >> /dev/null 2>&1`, plus a queued worker via the scheduler or `php artisan queue:work --stop-when-empty` managed by the host.
10. Create the real super admin, enable 2FA, rotate the seeded password.

## Shared-hosting constraints

- **No Redis, Horizon, Soketi or long-running daemons.** Session/queue/cache drivers are `database`/`file`.
- mPDF needs writable temp/cache paths; PDFs are generated on demand, not pre-generated.
- External font loading (Bunny Fonts) requires outbound HTTPS; fonts have local fallbacks.
- YouTube embeds require outbound access to `www.youtube-nocookie.com`.

## Post-deploy checks

- `php artisan about`
- `php artisan route:list`
- Visit `/`, `/courses`, `/pricing`, `/certificates/verify/{code}`, `/login`, `/admin`.
- Confirm no published courses before the review process is complete.
