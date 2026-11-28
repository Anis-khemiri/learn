<?php

namespace App\Http\Controllers\Commerce;

use App\Domain\Commerce\CartService;
use App\Domain\Commerce\Contracts\PaymentGateway;
use App\Domain\Commerce\OrderService;
use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly CartService $carts,
        private readonly OrderService $orders,
        private readonly PaymentGateway $gateway,
    ) {}

    public function index(Request $request): Response
    {
        $cart = $this->carts->for($request->user());
        $totals = $this->carts->totals($cart);
        $locale = app()->getLocale();

        abort_if($cart->items->isEmpty(), 302, '', ['Location' => route('cart.index')]);

        return Inertia::render('commerce/checkout', [
            'items' => $cart->items->map(fn ($item) => [
                'name' => $item->product?->translation($locale)?->name,
                'price' => (float) $item->product?->price,
                'child_name' => $item->child?->display_name,
            ]),
            'totals' => [
                'subtotal' => $totals['subtotal'],
                'discount' => $totals['discount'],
                'total' => $totals['total'],
                'currency' => $totals['currency'],
            ],
            'gateway' => [
                'key' => $this->gateway->key(),
                'label' => $this->gateway->label(),
            ],
            'bank' => config('lma.payments.manual'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'country' => ['required', 'string', 'size:2'],
            'city' => ['nullable', 'string', 'max:80'],
            'address' => ['nullable', 'string', 'max:180'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'terms' => ['accepted'],
        ]);

        $cart = $this->carts->for($request->user());
        $key = session('checkout_key') ?? (string) Str::uuid();
        session(['checkout_key' => $key]);

        $order = $this->orders->placeFromCart($request->user(), $cart, $data, $key);

        session()->forget('checkout_key');

        $checkout = $this->gateway->createCheckout($order);

        return redirect($checkout['redirect'] ?? route('checkout.instructions', $order->public_id));
    }

    public function instructions(Request $request, Order $order): Response
    {
        $this->authorize('view', $order);

        return Inertia::render('commerce/instructions', [
            'order' => [
                'public_id' => $order->public_id,
                'number' => $order->number,
                'total' => (float) $order->total,
                'currency' => $order->currency,
                'status' => $order->status,
                'placed_at' => $order->placed_at?->toDateTimeString(),
            ],
            'bank' => config('lma.payments.manual'),
            'support_email' => config('lma.brand.support_email'),
        ]);
    }

    public function thankYou(Request $request, Order $order): Response
    {
        $this->authorize('view', $order);

        return Inertia::render('commerce/thank-you', [
            'order' => [
                'number' => $order->number,
                'status' => $order->status,
                'total' => (float) $order->total,
                'currency' => $order->currency,
            ],
        ]);
    }
}
