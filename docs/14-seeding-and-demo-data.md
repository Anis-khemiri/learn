# 14. Seeding and demo data

Run `php artisan migrate:fresh --seed` in development. `DatabaseSeeder` calls eight seeders in order.

| Seeder | Creates |
|---|---|
| `RolesAndPermissionsSeeder` | 4 roles, 11 granular permissions |
| `AgeGroupSeeder` | Active age groups (3–5, 6–8, 9–12) |
| `CategorySeeder` | Course categories with translations |
| `CourseSeeder` | "My First Islam" — 6 sections / 30 lessons, all **draft** |
| `ProductSeeder` | 4 products (single active, 3 inactive bundles) |
| `BadgeSeeder` | Achievement badges |
| `MarketingSeeder` | 8 FAQs, testimonial placeholder, 1 draft blog post |
| `AdminUserSeeder` | Super admin + demo parent and child |

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Super admin | `admin@littlemuslimacademy.test` | `ChangeMe!2026` |
| Parent | `parent@example.com` | `password` |

The seeded child (Yusuf) belongs to the demo parent. The child has **no** email or password — select it from the parent dashboard.

## Safety rules in seeding

- No course, section or lesson is published by the seeders.
- No fake payments, paid orders or enrolments are created.
- No certificate is issued at seed time.
- Testimonial is explicitly a placeholder and inactive until approved.

Change or remove all demo credentials before any public deployment.
