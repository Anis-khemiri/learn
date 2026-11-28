# 11. Child safety and privacy

## Structural protections

- **No child credentials:** children have no email or password. Only the parent authenticates.
- **No public child profiles:** no route renders a child profile publicly. Verification pages show only the first name token from `child_display_name` (`CertificateVerificationController::maskName()`).
- **No chat, comments, messaging or ads:** there is no schema or route for them.
- **Kid mode:** `/learn` requires `child.mode` middleware plus an active child in the parent's session; leaving requires a parent action/gate.
- **Server-side access:** lesson and quiz access is re-checked on every request; hiding a UI link is not access control.

## Data minimisation

- Child records contain display name, birth year, age group, avatar key and locale — nothing contact-related.
- Billing details belong to the parent order, not the child.
- Quiz attempts and progress are keyed to the child profile for parent insight only.

## Audit and transparency

- `audit_logs` record publication, payment, refund and other privileged actions with actor and role.
- `privacy`, `terms` and `refunds` legal pages are in the public shell and must state these guarantees.
- Support/deletion requests go to the configured `brand.support_email`.

## Tests

`tests/Feature/Platform/PrivacyTest.php` verifies, among other things, that certificate verification masks the child's full name and that a parent cannot access another parent's child data. `AuthorizationTest.php` and `CourseAccessTest.php` cover role and enrolment boundaries.

## Operator warnings

- Never expose `child_profiles` in public API responses or admin exports to parents.
- Keep the default admin password rotated and 2FA enabled.
- YouTube embeds can leak the child's IP to the embed host; `youtube-nocookie` reduces (does not eliminate) tracking. Document this in the privacy notice.
