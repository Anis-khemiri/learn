<?php

namespace App\Domain\Commerce;

use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Support\Money;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ValidationException;

final class CartService
{
    public function for(User $user): Cart
    {
        $cart = Cart::firstOrCreate(
            ['user_id' => $user->id],
            ['currency' => config('lma.currency', 'USD')],
        );

        return $cart->load(['items.product.translations', 'coupon']);
    }

    public function add(User $user, Product $product, ?int $childId = null): CartItem
    {
        if (! $product->is_active) {
            throw ValidationException::withMessages(['product' => __('This product is not available.')]);
        }

        if ($childId !== null) {
            $owns = $user->children()->whereKey($childId)->exists();

            if (! $owns) {
                throw new AccessDeniedHttpException('Child does not belong to this parent.');
            }
        }

        $cart = $this->for($user);

        $existing = $cart->items()
            ->where('product_id', $product->id)
            ->where('child_id', $childId)
            ->first();

        if ($existing) {
            return $existing;
        }

        return $cart->items()->create([
            'product_id' => $product->id,
            'child_id' => $childId,
            'quantity' => 1,
        ]);
    }

    public function remove(User $user, int $itemId): void
    {
        $cart = $this->for($user);
        $cart->items()->whereKey($itemId)->delete();
    }

    public function clear(Cart $cart): void
    {
        $cart->items()->delete();
        $cart->update(['coupon_id' => null]);
    }

    /**
     * @return array{ok: bool, message: string, coupon: ?Coupon}
     */
    public function applyCoupon(Cart $cart, ?string $code): array
    {
        if (! $code) {
            $cart->update(['coupon_id' => null]);

            return ['ok' => true, 'message' => __('Coupon removed.'), 'coupon' => null];
        }

        $coupon = Coupon::whereRaw('UPPER(code) = ?', [mb_strtoupper(trim($code))])->first();

        if (! $coupon || ! $coupon->isValidNow()) {
            return ['ok' => false, 'message' => __('This coupon is invalid or has expired.'), 'coupon' => null];
        }

        $subtotal = $this->subtotal($cart);

        if ($coupon->min_order_total !== null && $subtotal < (float) $coupon->min_order_total) {
            return [
                'ok' => false,
                'message' => __('This coupon requires a minimum order of :amount.', ['amount' => Money::plain($coupon->min_order_total, $coupon->currency ?? $cart->currency)]),
                'coupon' => null,
            ];
        }

        if ($coupon->first_purchase_only) {
            $hasPaid = Order::where('user_id', $cart->user_id)->where('status', 'paid')->exists();

            if ($hasPaid) {
                return ['ok' => false, 'message' => __('This coupon is only valid on a first purchase.'), 'coupon' => null];
            }
        }

        if ($coupon->max_per_user !== null) {
            $used = $coupon->redemptions()->where('user_id', $cart->user_id)->count();

            if ($used >= $coupon->max_per_user) {
                return ['ok' => false, 'message' => __('You have already used this coupon.'), 'coupon' => null];
            }
        }

        if (! $this->couponAppliesToCart($coupon, $cart)) {
            return ['ok' => false, 'message' => __('This coupon does not apply to the items in your cart.'), 'coupon' => null];
        }

        $cart->update(['coupon_id' => $coupon->id]);

        return ['ok' => true, 'message' => __('Coupon applied.'), 'coupon' => $coupon];
    }

    public function subtotal(Cart $cart): float
    {
        return Money::round($cart->items->sum(
            fn (CartItem $item) => (float) $item->product->price * $item->quantity,
        ));
    }

    /**
     * @return array{subtotal: float, discount: float, total: float, currency: string, coupon: ?Coupon}
     */
    public function totals(Cart $cart): array
    {
        $cart->loadMissing(['items.product', 'coupon']);

        $subtotal = $this->subtotal($cart);
        $discount = 0.0;

        if ($cart->coupon && $cart->coupon->isValidNow()) {
            $discount = $cart->coupon->discountFor($subtotal);
        }

        return [
            'subtotal' => $subtotal,
            'discount' => $discount,
            'total' => Money::round(max(0, $subtotal - $discount)),
            'currency' => $cart->currency,
            'coupon' => $cart->coupon,
        ];
    }

    private function couponAppliesToCart(Coupon $coupon, Cart $cart): bool
    {
        $appliesTo = $coupon->applies_to;

        if (empty($appliesTo['product_ids']) && empty($appliesTo['course_ids'])) {
            return true;
        }

        $productIds = $cart->items->pluck('product_id')->all();
        $courseIds = $cart->items->map(fn (CartItem $item) => $item->product->course_id)->filter()->all();

        return (bool) array_intersect($productIds, $appliesTo['product_ids'] ?? [])
            || (bool) array_intersect($courseIds, $appliesTo['course_ids'] ?? []);
    }
}
