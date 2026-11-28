# 18. Security review

## Controls implemented

| Area | Control |
|---|---|
| Authentication | Fortify, email verification, 2FA, passkeys |
| Authorization | Spatie roles/permissions + policies + `role:` middleware; server-side only |
| Child isolation | `child.mode` middleware, session-bound active child, parent ownership policies |
| Religious content | Three-stage review + `PublishGuard` |
| Payments | Locked order, amount/currency verification, idempotency, audited admin verification |
| Rate limiting | `playback`, `quiz-submit`, `contact` limiters |
| File delivery | Signed subtitle URLs; signed **and authenticated** attachment URLs |
| Input validation | Form requests/controller validation; Arabic rules in app code (no DB CHECK dependency) |
| Audit | `audit_logs` for publication, payment, refund, settings changes |
| CSRF | Laravel web middleware (all mutations are POST/PATCH/DELETE) |

## Known limitations (must be disclosed, not hidden)

1. **YouTube unlisted video is not DRM.** Video IDs are observable and shareable. `securityLevel() = none`; migrate to a signed-token provider before charging at scale.
2. **Manual payments rely on operator diligence.** No automated bank reconciliation; fake receipts are possible. Verify statements, not screenshots.
3. **Encrypted fields:** none currently at rest beyond Laravel's default cookie/session encryption; child data is minimal by design.
4. **Shared hosting** limits process isolation and long-running workers; keep queues short and idempotent.

## Secrets and configuration

- All credentials in `.env`; never committed.
- Change seeded passwords; enable 2FA on all staff accounts.
- Sandbox payment gateway is blocked in production by `ManualGateway`/payment config checks.
- Webhook endpoints are reserved and must verify signatures before any future use.

## Recommended next security work

Signed video URLs, staff IP allow-listing, automated audit alerts, periodic penetration test, and a documented data-deletion workflow.
