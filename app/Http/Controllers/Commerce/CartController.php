<?php

namespace App\Http\Controllers\Commerce;

use App\Domain\Commerce\CartService;
use App\Http\Controllers\Controller;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(private readonly CartService $carts) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $cart = $this->carts->for($user);
        $totals = $this->carts->totals($cart);
        $locale = app()->getLocale();

        return Inertia::render('commerce/cart', [
            'items' => $cart->items->map(fn (CartItem $item) => [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'name' => $item->product?->translation($locale)?->name,
                'type' => $item->product?->type,
                'price' => (float) $item->product?->price,
                'currency' => $item->product?->currency,
                'child_id' => $item->child_id,
                'child_name' => $item->child?->display_name,
            ]),
            'totals' => [
                'subtotal' => $totals['subtotal'],
                'discount' => $totals['discount'],
                'total' => $totals['total'],
                'currency' => $totals['currency'],
                'coupon' => $totals['coupon'] ? [
                    'code' => $totals['coupon']->code,
                    'type' => $totals['coupon']->type,
                    'value' => (float) $totals['coupon']->value,
                ] : null,
            ],
            'children' => $user->children()->where('status', 'active')->get(['id', 'display_name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'child_id' => ['nullable', 'integer', 'exists:child_profiles,id'],
        ]);

        $product = Product::findOrFail($data['product_id']);

        $this->carts->add($request->user(), $product, $data['child_id'] ?? null);

        return redirect()->route('cart.index')->with('success', __('Added to your cart.'));
    }

    public function destroy(Request $request, CartItem $item): RedirectResponse
    {
        abort_unless($item->cart?->user_id === $request->user()->id, 403);

        $this->carts->remove($request->user(), $item->id);

        return back()->with('success', __('Item removed.'));
    }

    public function coupon(Request $request): RedirectResponse
    {
        $data = $request->validate(['code' => ['nullable', 'string', 'max:40']]);

        $cart = $this->carts->for($request->user());
        $result = $this->carts->applyCoupon($cart, $data['code'] ?? null);

        return back()->with($result['ok'] ? 'success' : 'error', $result['message']);
    }
}
