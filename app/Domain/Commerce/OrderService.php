<?php

namespace App\Domain\Commerce;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\User;
use App\Support\Money;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\ValidationException;

final class OrderService
{
    public function __construct(private readonly CartService $carts) {}

    /**
     * Create an order from the cart. Prices and totals are always recomputed
     * server-side; nothing monetary is trusted from the client.
     */
    public function placeFromCart(
        User $user,
        Cart $cart,
        array $billing = [],
        ?string $idempotencyKey = null,
    ): Order {
        if ($idempotencyKey) {
            $existing = Order::where('user_id', $user->id)
                ->where('idempotency_key', $idempotencyKey)
                ->first();

            if ($existing) {
                return $existing;
            }
        }

        $cart->loadMissing(['items.product.translations', 'coupon']);

        if ($cart->items->isEmpty()) {
            throw ValidationException::withMessages(['cart' => __('Your cart is empty.')]);
        }

        return DB::transaction(function () use ($user, $cart, $billing, $idempotencyKey) {
            $totals = $this->carts->totals($cart);

            $order = Order::create([
                'user_id' => $user->id,
                'status' => 'pending',
                'subtotal' => $totals['subtotal'],
                'discount_total' => $totals['discount'],
                'tax_total' => 0,
                'total' => $totals['total'],
                'currency' => $totals['currency'],
                'coupon_id' => $totals['coupon']?->id,
                'billing' => $billing,
                'customer_email' => $user->email,
                'customer_name' => $billing['name'] ?? $user->name,
                'idempotency_key' => $idempotencyKey,
                'placed_at' => now(),
            ]);

            foreach ($cart->items as $item) {
                /** @var CartItem $item */
                $product = $item->product;
                $unitPrice = (float) $product->price;
                $lineTotal = Money::round($unitPrice * $item->quantity);

                $order->items()->create([
                    'product_id' => $product->id,
                    'course_id' => $product->course_id,
                    'name' => $product->translation(app()->getLocale())?->name ?? $product->slug,
                    'description' => $product->translation(app()->getLocale())?->description,
                    'unit_price' => $unitPrice,
                    'quantity' => $item->quantity,
                    'discount_total' => 0,
                    'total' => $lineTotal,
                    'currency' => $totals['currency'],
                    'metadata' => [
                        'child_ids' => $item->child_id ? [$item->child_id] : [],
                        'type' => $product->type,
                        'bundle_course_ids' => $product->isBundle()
                            ? $product->bundleItems()->pluck('course_id')->all()
                            : [],
                    ],
                ]);
            }

            $this->carts->clear($cart);

            return $order->load('items');
        });
    }

    public function cancel(Order $order, ?string $reason = null): Order
    {
        if ($order->isPaid()) {
            throw ValidationException::withMessages(['order' => __('A paid order cannot be cancelled.')]);
        }

        $order->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
            'notes' => trim(($order->notes ? $order->notes."\n" : '').($reason ?? '')),
        ]);

        return $order;
    }

    public function generateNumber(): string
    {
        return 'LMA-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
    }
}
