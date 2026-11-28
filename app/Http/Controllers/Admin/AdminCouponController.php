<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminCouponController extends Controller
{
    public function index(): Response
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        return Inertia::render('admin/coupons/index', [
            'coupons' => Coupon::query()
                ->withCount('redemptions')
                ->latest()
                ->get()
                ->map(fn (Coupon $coupon) => [
                    'id' => $coupon->id,
                    'code' => $coupon->code,
                    'type' => $coupon->type,
                    'value' => (float) $coupon->value,
                    'currency' => $coupon->currency,
                    'min_order_total' => $coupon->min_order_total ? (float) $coupon->min_order_total : null,
                    'starts_at' => $coupon->starts_at?->toDateString(),
                    'expires_at' => $coupon->expires_at?->toDateString(),
                    'max_redemptions' => $coupon->max_redemptions,
                    'redemptions_count' => $coupon->redemptions_count,
                    'max_per_user' => $coupon->max_per_user,
                    'first_purchase_only' => $coupon->first_purchase_only,
                    'is_active' => $coupon->is_active,
                ]),
        ]);
    }

    public function create(): Response
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        return Inertia::render('admin/coupons/form', ['coupon' => null]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        $data = $this->validated($request);
        $data['code'] = mb_strtoupper($data['code']);

        $coupon = Coupon::create($data);

        Audit::log('coupon.created', $coupon);

        return redirect()->route('admin.coupons.index')->with('success', __('Coupon created.'));
    }

    public function edit(Coupon $coupon): Response
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        return Inertia::render('admin/coupons/form', [
            'coupon' => [
                'id' => $coupon->id,
                'code' => $coupon->code,
                'type' => $coupon->type,
                'value' => (float) $coupon->value,
                'currency' => $coupon->currency,
                'min_order_total' => $coupon->min_order_total ? (float) $coupon->min_order_total : null,
                'starts_at' => $coupon->starts_at?->toDateString(),
                'expires_at' => $coupon->expires_at?->toDateString(),
                'max_redemptions' => $coupon->max_redemptions,
                'max_per_user' => $coupon->max_per_user,
                'first_purchase_only' => $coupon->first_purchase_only,
                'is_active' => $coupon->is_active,
            ],
        ]);
    }

    public function update(Request $request, Coupon $coupon): RedirectResponse
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        $data = $this->validated($request);
        $data['code'] = mb_strtoupper($data['code']);

        $coupon->update($data);

        Audit::log('coupon.updated', $coupon);

        return back()->with('success', __('Coupon saved.'));
    }

    public function destroy(Coupon $coupon): RedirectResponse
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        $coupon->update(['is_active' => false]);
        $coupon->delete();

        Audit::log('coupon.deleted', $coupon);

        return redirect()->route('admin.coupons.index')->with('success', __('Coupon deleted.'));
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'code' => ['required', 'string', 'max:40', 'alpha_dash', Rule::unique('coupons', 'code')->ignore($request->route('coupon'))],
            'type' => ['required', Rule::in(['percentage', 'fixed'])],
            'value' => ['required', 'numeric', 'min:0.01', 'max:99999'],
            'currency' => ['nullable', Rule::in(config('lma.supported_currencies'))],
            'min_order_total' => ['nullable', 'numeric', 'min:0'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'max_redemptions' => ['nullable', 'integer', 'min:1'],
            'max_per_user' => ['required', 'integer', 'min:1', 'max:100'],
            'first_purchase_only' => ['boolean'],
            'is_active' => ['boolean'],
        ]);
    }
}
