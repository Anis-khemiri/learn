# Little Muslim Academy — أكاديمية المسلم الصغير

An Arabic-first, fully-vocalized Islamic video course platform for children, built with Laravel 13, Inertia 3, React 19, TypeScript, Tailwind 4 and MySQL.

## Quick start (development)

```bash
composer install
npm install
cp .env.example .env        # configure DB + LMA_* settings
php artisan key:generate
php artisan migrate --seed
npm run build
php artisan serve           # plus your Vite dev server, or use Herd/Laragon
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Super admin | `admin@littlemuslimacademy.test` | `ChangeMe!2026` |
| Parent | `parent@example.com` | `password` |

Children have no email or password — select a child profile from the parent dashboard to enter kid mode.

> All seeded courses are unpublished drafts. Nothing religious goes live without linguistic, Islamic and educational approval.

## Tests and build

```bash
php artisan test
npm run build
```

## Documentation

All implementation documentation is in [`docs/`](docs/):

1. Product overview · 2. Phase-0 audit · 3. Architecture · 4. Database schema · 5. Routes & permissions · 6. Authentication & roles · 7. Content review & publishing · 8. Arabic content standard · 9. Video delivery · 10. Commerce & payments · 11. Child safety & privacy · 12. UI design system · 13. Internationalization & RTL · 14. Seeding & demo data · 15. Deployment (cPanel) · 16. Testing · 17. Operations runbook · 18. Security review · 19. Roadmap

## Key guarantees

- Arabic is the canonical educational language with full tashkeel; en/fr are interface/subtitle aids only.
- `PublishGuard` is the only publication path and enforces three scholarly reviews.
- Enrolments are granted only after verified payment.
- No child emails, passwords, public profiles, chat or ads.
- Server-side authorization for every privileged action.

Based on the official Laravel React starter kit (Fortify auth, 2FA, passkeys).
