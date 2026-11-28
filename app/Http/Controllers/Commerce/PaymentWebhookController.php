<?php

namespace App\Http\Controllers\Commerce;

use App\Domain\Commerce\PaymentService;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\PaymentEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function __invoke(Request $request, string $provider): JsonResponse
    {
        $gateway = $this->payments->gateway();

        abort_unless($gateway->key() === $provider, 404);

        try {
            $event = $gateway->verifyWebhook($request);
        } catch (\Throwable $e) {
            return response()->json(['error' => 'invalid_signature'], 400);
        }

        $record = PaymentEvent::firstOrCreate(
            ['event_id' => $event['event_id']],
            [
                'provider' => $provider,
                'type' => $event['type'],
                'payload' => $event['payload'],
                'signature_valid' => true,
            ],
        );

        if ($record->processed_at !== null) {
            return response()->json(['ok' => true, 'duplicate' => true]);
        }

        if ($event['type'] === 'payment.succeeded' && $event['order_id']) {
            $order = Order::find($event['order_id']);

            if ($order) {
                $this->payments->markPaid($order, [
                    'provider' => $provider,
                    'provider_payment_id' => $event['payload']['payment_id'] ?? null,
                    'amount' => $event['amount'] ?? 0,
                    'currency' => $event['currency'] ?? $order->currency,
                    'event_id' => $event['event_id'],
                    'payload' => $event['payload'],
                ]);
            }
        }

        $record->update(['processed_at' => now()]);

        return response()->json(['ok' => true]);
    }
}
