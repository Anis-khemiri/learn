<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Commerce\PaymentService;
use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    public function __construct(private readonly PaymentService $payments) {}

    public function index(Request $request): Response
    {
        abort_unless(auth()->user()->isStaff(), 403);

        $query = Order::query()->with('user:id,name,email')->latest();

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        if ($search = trim((string) $request->query('q'))) {
            $query->where(function ($q) use ($search) {
                $q->where('number', 'like', "%{$search}%")
                    ->orWhere('customer_email', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%");
            });
        }

        return Inertia::render('admin/orders/index', [
            'orders' => $query->paginate(20)->withQueryString()->through(fn (Order $order) => [
                'id' => $order->id,
                'number' => $order->number,
                'customer' => $order->customer_name,
                'email' => $order->customer_email,
                'status' => $order->status,
                'total' => (float) $order->total,
                'currency' => $order->currency,
                'placed_at' => $order->placed_at?->toDateString(),
            ]),
            'filters' => ['status' => $request->query('status'), 'q' => $request->query('q')],
            'statuses' => Order::STATUSES,
        ]);
    }

    public function show(Order $order): Response
    {
        abort_unless(auth()->user()->isStaff(), 403);

        $order->load(['items', 'payments', 'refunds', 'user:id,name,email', 'coupon']);

        return Inertia::render('admin/orders/show', [
            'order' => [
                'id' => $order->id,
                'number' => $order->number,
                'status' => $order->status,
                'customer' => $order->customer_name,
                'email' => $order->customer_email,
                'billing' => $order->billing,
                'subtotal' => (float) $order->subtotal,
                'discount_total' => (float) $order->discount_total,
                'total' => (float) $order->total,
                'refunded_total' => (float) $order->refunded_total,
                'currency' => $order->currency,
                'coupon' => $order->coupon?->code,
                'notes' => $order->notes,
                'placed_at' => $order->placed_at?->toDateTimeString(),
                'paid_at' => $order->paid_at?->toDateTimeString(),
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'name' => $item->name,
                    'course_id' => $item->course_id,
                    'quantity' => $item->quantity,
                    'unit_price' => (float) $item->unit_price,
                    'total' => (float) $item->total,
                    'child_ids' => $item->metadata['child_ids'] ?? [],
                ]),
                'payments' => $order->payments->map(fn ($payment) => [
                    'id' => $payment->id,
                    'provider' => $payment->provider,
                    'status' => $payment->status,
                    'amount' => (float) $payment->amount,
                    'method' => $payment->method,
                    'paid_at' => $payment->paid_at?->toDateTimeString(),
                ]),
                'refunds' => $order->refunds->map(fn ($refund) => [
                    'id' => $refund->id,
                    'amount' => (float) $refund->amount,
                    'reason' => $refund->reason,
                    'status' => $refund->status,
                    'created_at' => $refund->created_at?->toDateString(),
                ]),
            ],
            'bank' => config('lma.payments.manual'),
        ]);
    }

    /**
     * Record a verified manual payment. This is the ONLY way a manual order
     * becomes paid; there is no self-service "mark as paid" for customers.
     */
    public function markPaid(Request $request, Order $order): RedirectResponse
    {
        abort_unless($request->user()->isAdmin() && $request->user()->can('order.update'), 403);

        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0'],
            'currency' => ['required', 'string', 'size:3'],
            'method' => ['required', 'string', 'max:40'],
            'reference' => ['nullable', 'string', 'max:120'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        $this->payments->markPaid($order, [
            'provider' => 'manual',
            'provider_payment_id' => $data['reference'] ?? null,
            'amount' => (float) $data['amount'],
            'currency' => $data['currency'],
            'method' => $data['method'],
            'payload' => ['verified_by' => $request->user()->id, 'note' => $data['note'] ?? null],
        ]);

        return back()->with('success', __('Payment recorded and access granted.'));
    }

    public function refund(Request $request, Order $order): RedirectResponse
    {
        $this->authorize('refund', $order);

        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $payment = $order->payments()->where('status', 'paid')->latest()->first();

        abort_unless($payment, 422, __('This order has no captured payment.'));

        $this->payments->recordRefund($order, $payment, (float) $data['amount'], $data['reason'], $request->user()->id);

        Audit::log('order.refunded', $order, [], ['amount' => (float) $data['amount']]);

        return back()->with('success', __('Refund recorded.'));
    }
}
