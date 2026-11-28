<?php

namespace App\Domain\Commerce;

use App\Domain\Commerce\Contracts\PaymentGateway;
use App\Models\CouponRedemption;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Refund;
use App\Support\Audit;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class PaymentService
{
    public function __construct(private readonly PaymentGateway $gateway) {}

    public function gateway(): PaymentGateway
    {
        return $this->gateway;
    }

    /**
     * Mark an order as paid after a *verified* payment.
     *
     * @param  array{provider?: string, provider_payment_id?: ?string, amount: float|string, currency?: string, method?: ?string, payload?: array, event_id?: ?string}  $data
     */
    public function markPaid(Order $order, array $data): Payment
    {
        return DB::transaction(function () use ($order, $data) {
            /** @var Order $locked */
            $locked = Order::query()->lockForUpdate()->findOrFail($order->id);

            $existing = $locked->payments()->where('status', 'paid')->first();

            if ($existing) {
                return $existing;
            }

            $amount = Money::round($data['amount']);
            $currency = $data['currency'] ?? $locked->currency;

            if (Money::minorUnits($amount) !== Money::minorUnits($locked->total)) {
                throw ValidationException::withMessages([
                    'amount' => __('The paid amount does not match the order total.'),
                ]);
            }

            if ($currency !== $locked->currency) {
                throw ValidationException::withMessages([
                    'currency' => __('The payment currency does not match the order currency.'),
                ]);
            }

            $payment = $locked->payments()->create([
                'provider' => $data['provider'] ?? $this->gateway->key(),
                'provider_payment_id' => $data['provider_payment_id'] ?? null,
                'provider_event_id' => $data['event_id'] ?? null,
                'status' => 'paid',
                'amount' => $amount,
                'currency' => $currency,
                'method' => $data['method'] ?? null,
                'paid_at' => now(),
                'payload' => $data['payload'] ?? null,
            ]);

            $locked->update([
                'status' => 'paid',
                'paid_at' => now(),
            ]);

            $this->grantEnrollments($locked, $payment);

            if ($locked->coupon_id) {
                CouponRedemption::firstOrCreate(
                    ['coupon_id' => $locked->coupon_id, 'order_id' => $locked->id],
                    [
                        'user_id' => $locked->user_id,
                        'amount_discounted' => $locked->discount_total,
                        'created_at' => now(),
                    ],
                );
            }

            Audit::log('payment.paid', $payment, [], [
                'order_id' => $locked->id,
                'amount' => $amount,
                'currency' => $currency,
            ]);

            return $payment;
        });
    }

    public function grantEnrollments(Order $order, ?Payment $payment = null): int
    {
        $order->loadMissing('items');
        $granted = 0;

        foreach ($order->items as $item) {
            $courseIds = $item->course_id ? [$item->course_id] : [];
            $metadata = $item->metadata ?? [];
            $courseIds = array_unique(array_merge($courseIds, $metadata['bundle_course_ids'] ?? []));

            $childIds = $metadata['child_ids'] ?? [];

            foreach (array_unique($childIds) as $childId) {
                foreach ($courseIds as $courseId) {
                    Enrollment::updateOrCreate(
                        ['child_id' => $childId, 'course_id' => $courseId],
                        [
                            'order_id' => $order->id,
                            'source' => $metadata['type'] === 'bundle' ? 'bundle' : 'purchase',
                            'granted_at' => now(),
                            'revoked_at' => null,
                        ],
                    );

                    $granted++;
                }
            }
        }

        return $granted;
    }

    public function recordRefund(Order $order, Payment $payment, float $amount, ?string $reason, ?int $adminId = null): Refund
    {
        return DB::transaction(function () use ($order, $payment, $amount, $reason, $adminId) {
            $amount = Money::round($amount);

            if ($amount <= 0 || $amount > (float) $payment->amount) {
                throw ValidationException::withMessages(['amount' => __('Invalid refund amount.')]);
            }

            $refund = Refund::create([
                'payment_id' => $payment->id,
                'order_id' => $order->id,
                'amount' => $amount,
                'currency' => $payment->currency,
                'reason' => $reason,
                'status' => 'succeeded',
                'processed_by' => $adminId,
            ]);

            $totalRefunded = Money::round((float) $order->refunded_total + $amount);
            $fullyRefunded = Money::minorUnits($totalRefunded) >= Money::minorUnits($order->total);

            $order->update([
                'refunded_total' => $totalRefunded,
                'status' => $fullyRefunded ? 'refunded' : 'partially_refunded',
            ]);

            $payment->update([
                'status' => $fullyRefunded ? 'refunded' : 'partially_refunded',
            ]);

            Audit::log('payment.refunded', $refund, [], [
                'order_id' => $order->id,
                'amount' => $amount,
            ]);

            return $refund;
        });
    }
}
