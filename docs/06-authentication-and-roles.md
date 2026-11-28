# 6. Authentication and roles

The project uses the official Laravel React starter kit: Fortify handles registration, login, password reset, email verification, two-factor authentication and passkeys.

## Parent accounts

- `App\Actions\Fortify\CreateNewUser` validates name/email/password/locale, creates the user, assigns the `parent` role, and creates a `parent_profile`.
- Registration locale is validated against `config('lma.locales')`; default is `en`.
- Email verification is enabled (`verified` middleware on parent/child/admin routes).
- 2FA and passkey pages ship from the starter kit.

## Staff accounts

- Seeded super admin: `admin@littlemuslimacademy.test` / `ChangeMe!2026` (change immediately in production).
- Roles: `super_admin`, `admin`, `instructor`, `parent`.
- Staff log in through the same Fortify form and are redirected by `DashboardRedirectController` to `/admin`.

## Children

- **No email, no password, no registration.** A child is a `child_profiles` row owned by a parent.
- A parent selects a child via `POST /parent/children/{child}/enter`; `ChildSession::child()` resolves the active child from the parent's session on every request.
- `POST /parent/kid-mode/exit` clears the active child; the UI asks for a parent confirmation before calling it.
- `POST /parent/kid-mode/gate` re-enters with a password check.

## Role matrix (summary)

| Capability | Parent | Instructor | Admin | Child session |
|---|---|---|---|---|
| Create/edit own children | yes | no | read-only support | no |
| Buy courses | yes | no | no | no |
| Assign purchases to children | yes | no | support only | no |
| Create/update courses | no | yes | yes | no |
| Publish course | no | no | yes | no |
| Review linguistic/islamic | no | no | yes | no |
| Review educational | no | yes | yes | no |
| Verify payments / refund | no | no | yes | no |
| Change platform settings | no | no | yes | no |
| Watch enrolled lessons | via child session | no | no | yes |

All checks are repeated server-side. See `05-routes-and-permissions.md`.
