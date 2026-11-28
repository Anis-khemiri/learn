<?php

namespace App\Domain\Commerce\Gateways;

use App\Domain\Commerce\Contracts\PaymentGateway;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\Request;
use LogicException;

/**
 * Manual / bank-transfer gateway.
 *
 * This is a real, honest payment path: the customer pays out-of-band and an
 * administrator verifies the transfer before access is granted. There is no
 * fake "success" state anywhere in this class.
 */
final class ManualGateway implements PaymentGateway
{
    public function key(): string
    {
        return 'manual';
    }

    public function label(): string
    {
        return 'Bank transfer / Wise (verified by our team)';
    }

    public function supports(string $currency): bool
    {
        return in_array($currency, ['USD', 'EUR', 'GBP', 'CAD', 'AUD'], true);
    }

    public function createCheckout(Order $order): array
    {
        return [
            'type' => 'manual',
            'redirect' => route('checkout.instructions', ['order' => $order->public_id]),
            'instructions' => __('Transfer the exact amount using the order number as the payment reference. Access is granted after our team verifies the transfer.'),
        ];
    }

    public function verifyWebhook(Request $request): array
    {
        throw new LogicException('The manual gateway does not accept webhooks.');
    }

    public function refund(Payment $payment, float $amount, string $reason): array
    {
        return ['refund_id' => null, 'status' => 'pending'];
    }
}
