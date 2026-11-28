<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Support\Money;
use Inertia\Inertia;
use Inertia\Response;

class PricingController extends Controller
{
    public function __invoke(): Response
    {
        $locale = app()->getLocale();

        $products = Product::query()
            ->active()
            ->with(['translations', 'courses.translations'])
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'slug' => $product->slug,
                'type' => $product->type,
                'name' => $product->translation($locale)?->name,
                'description' => $product->translation($locale)?->description,
                'features' => $product->translation($locale)?->features ?? [],
                'price' => (float) $product->price,
                'currency' => $product->currency,
                'formatted' => Money::format($product->price, $product->currency, $locale),
                'compare_at' => $product->compare_at_price ? Money::format($product->compare_at_price, $product->currency, $locale) : null,
                'seat_limit' => $product->seat_limit,
                'courses' => $product->courses->map(fn ($course) => $course->translation($locale)?->title)->filter()->values(),
            ]);

        return Inertia::render('public/pricing', [
            'products' => $products,
        ]);
    }
}
