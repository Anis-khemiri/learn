<?php

namespace App\Domain\Commerce\Contracts;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;

interface PaymentGateway
{
    public function key(): string;

    public function label(): string;

    public function supports(string $currency): bool;

    /**
     * Start a payment. Returns a redirect URL or an instructions payload.
     *
     * @return array{type: string, redirect?: string, instructions?: string}
     */
    public function createCheckout(Order $order): array;

    /**
     * Verify and normalise an incoming webhook. Implementations MUST throw when
     * the signature is invalid.
     *
     * @return array{event_id: string, type: string, order_id: ?int, amount: ?float, currency: ?string, payload: array}
     */
    public function verifyWebhook(Request $request): array;

    /**
     * @return array{refund_id: ?string, status: string}
     */
    public function refund(Payment $payment, float $amount, string $reason): array;
}
