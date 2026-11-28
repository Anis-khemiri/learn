<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = $request->user()->orders()
            ->withCount('items')
            ->latest()
            ->paginate(10);

        return Inertia::render('parent/orders/index', [
            'orders' => $orders->through(fn (Order $order) => [
                'id' => $order->id,
                'public_id' => $order->public_id,
                'number' => $order->number,
                'status' => $order->status,
                'total' => (float) $order->total,
                'currency' => $order->currency,
                'items_count' => $order->items_count,
                'placed_at' => $order->placed_at?->toDateString(),
            ]),
        ]);
    }

    public function show(Request $request, Order $order): Response
    {
        $this->authorize('view', $order);

        $order->load(['items', 'payments']);

        return Inertia::render('parent/orders/show', [
            'order' => [
                'id' => $order->id,
                'public_id' => $order->public_id,
                'number' => $order->number,
                'status' => $order->status,
                'subtotal' => (float) $order->subtotal,
                'discount_total' => (float) $order->discount_total,
                'total' => (float) $order->total,
                'currency' => $order->currency,
                'placed_at' => $order->placed_at?->toDateTimeString(),
                'paid_at' => $order->paid_at?->toDateTimeString(),
                'items' => $order->items->map(fn ($item) => [
                    'name' => $item->name,
                    'quantity' => $item->quantity,
                    'unit_price' => (float) $item->unit_price,
                    'total' => (float) $item->total,
                ]),
                'payments' => $order->payments->map(fn ($payment) => [
                    'provider' => $payment->provider,
                    'status' => $payment->status,
                    'amount' => (float) $payment->amount,
                    'paid_at' => $payment->paid_at?->toDateTimeString(),
                ]),
            ],
        ]);
    }
}
