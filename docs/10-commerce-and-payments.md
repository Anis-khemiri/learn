# 10. Commerce and payments

## Products

`products` with translations and `type` (`single|bundle`); `bundle_items` link a bundle to courses. Seeded products:

| Slug | Price | Status |
|---|---|---|
| `my-first-arabic` | $19 | active |
| `three-course-bundle` | $39 | inactive |
| `six-course-bundle` | $79 | inactive |
| `family-package` | $99 | inactive |

Bundle/family products are inactive until seat allocation and catalogue enforcement are implemented.

## Cart and checkout

- `CartService` computes subtotals, coupon discounts and totals using `Money` (integer minor units for comparisons).
- `OrderService` creates orders with immutable item snapshots (`order_items.metadata` stores child IDs and bundle course IDs).
- Checkout collects billing details and requires acceptance of terms/refund policy.
- After checkout, the parent sees `/checkout/{order:public_id}/instructions` with bank details and the order number as reference.

## Payment abstraction

`PaymentGateway` interface; `ManualGateway` is the default via `LMA_PAYMENT_GATEWAY`. A sandbox/test gateway is blocked when `app()->environment('production')`. No gateway ever reports success purely from the browser.

`PaymentService::markPaid()`:

1. Locks the order row (`lockForUpdate`).
2. Returns an existing paid payment if present (idempotent).
3. Verifies paid amount equals order total in minor units and currency matches.
4. Creates the `Payment`, sets the order to `paid`, grants enrolments from item metadata, records coupon redemption, and writes an audit log.

Refunds use `recordRefund()` with amount validation and order/payment status transitions (`partially_refunded|refunded`).

## Enrolment rule

**Enrolments exist only after verified payment.** `grantEnrollments()` is called from `markPaid()` and from explicit admin verification. Cart checkout alone never grants access. Revocation sets `revoked_at`; `AccessService` only honours active enrolments.

## Admin verification

Admin order detail exposes the verification actions implemented in `AdminOrderController`. Operators must confirm the bank transfer before marking paid. Every action is audited.
