# 17. Operations runbook

## Daily

- Check failed jobs: `php artisan queue:failed` (database queue).
- Check `audit_logs` for unexpected `payment.paid`, `course.published`, `settings.updated` entries.
- Confirm queued worker/cron is running on the host.

## New course go-live

1. Instructor fills Arabic content (full tashkeel) and uploads video metadata.
2. Linguistic, Islamic and educational reviewers record approvals in admin reviews.
3. Admin opens the course and confirms `PublishGuard` reports **no blockers**.
4. Publish. Verify the course appears in `/courses` and its lessons in child mode for enrolled children only.
5. Product must be active and mapped to the course for purchase.

## Payment verification

1. Parent places order; receives instructions with the order number as reference.
2. Parent transfers funds and emails the receipt to `brand.support_email`.
3. Admin finds the order in `/admin/orders`, verifies the transfer in the bank statement.
4. Admin marks the payment paid — `PaymentService` grants enrolments automatically.
5. If the transfer is invalid, record failure; never mark paid. Refunds go through the refund action with a reason.

## Certificate issue

`CertificateService` issues a certificate when `ProgressService` confirms course completion (all published lessons complete, quiz thresholds met as configured). Serial and verification code are generated automatically. PDF rendering uses mPDF with the bundled `xbriyaz` font for Arabic shaping.

## Incident response

- **Unreviewed content leaked:** immediately `PublishGuard::unpublish()` the course, audit logs, identify bypass path.
- **Wrongful enrolment:** revoke enrolment (`revoked_at`), refund if required, audit.
- **Suspected payment fraud:** mark payment failed/refund, revoke enrolments, preserve `payment_events` payloads.

## Backups

Daily database dump + weekly `storage/` snapshot. Verify restore procedure before each release. Keep `.env` out of backups committed to source control.
