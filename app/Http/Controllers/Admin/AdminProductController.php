<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BundleItem;
use App\Models\Course;
use App\Models\Product;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminProductController extends Controller
{
    public function index(): Response
    {
        abort_unless(auth()->user()->isStaff(), 403);

        return Inertia::render('admin/products/index', [
            'products' => Product::query()
                ->with(['translations', 'course.translations', 'bundleItems.course.translations'])
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Product $product) => [
                    'id' => $product->id,
                    'slug' => $product->slug,
                    'type' => $product->type,
                    'name' => $product->translation('en')?->name,
                    'name_ar' => $product->translation('ar')?->name,
                    'price' => (float) $product->price,
                    'compare_at_price' => $product->compare_at_price ? (float) $product->compare_at_price : null,
                    'currency' => $product->currency,
                    'is_active' => $product->is_active,
                    'course' => $product->course?->translation('en')?->title,
                    'courses_count' => $product->bundleItems->count(),
                ]),
        ]);
    }

    public function create(): Response
    {
        abort_unless(auth()->user()->isStaff(), 403);

        return Inertia::render('admin/products/form', [
            'product' => null,
            'types' => ['course', 'bundle', 'family', 'subscription'],
            'courses' => $this->courses(),
            'currencies' => config('lma.supported_currencies'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        abort_unless(auth()->user()->isStaff(), 403);

        $data = $this->validated($request);

        $product = Product::create([
            'slug' => $this->uniqueSlug($data['slug'] ?? $data['translations']['en']['name']),
            'type' => $data['type'],
            'course_id' => $data['type'] === 'course' ? ($data['course_id'] ?? null) : null,
            'price' => $data['price'],
            'compare_at_price' => $data['compare_at_price'] ?? null,
            'currency' => $data['currency'],
            'seat_limit' => $data['seat_limit'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->saveTranslations($product, $data['translations']);
        $this->syncBundle($product, $data['course_ids'] ?? []);

        Audit::log('product.created', $product);

        return redirect()->route('admin.products.index')->with('success', __('Product created.'));
    }

    public function edit(Product $product): Response
    {
        abort_unless(auth()->user()->isStaff(), 403);

        $product->load(['translations', 'bundleItems']);

        return Inertia::render('admin/products/form', [
            'product' => [
                'id' => $product->id,
                'slug' => $product->slug,
                'type' => $product->type,
                'course_id' => $product->course_id,
                'course_ids' => $product->bundleItems->pluck('course_id')->all(),
                'price' => (float) $product->price,
                'compare_at_price' => $product->compare_at_price ? (float) $product->compare_at_price : null,
                'currency' => $product->currency,
                'seat_limit' => $product->seat_limit,
                'is_active' => $product->is_active,
                'sort_order' => $product->sort_order,
                'translations' => $product->translations->mapWithKeys(fn ($t) => [
                    $t->locale => [
                        'name' => $t->name,
                        'description' => $t->description,
                        'features' => $t->features ?? [],
                    ],
                ]),
            ],
            'types' => ['course', 'bundle', 'family', 'subscription'],
            'courses' => $this->courses(),
            'currencies' => config('lma.supported_currencies'),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        abort_unless(auth()->user()->isStaff(), 403);

        $data = $this->validated($request);

        $product->update([
            'type' => $data['type'],
            'course_id' => $data['type'] === 'course' ? ($data['course_id'] ?? null) : null,
            'price' => $data['price'],
            'compare_at_price' => $data['compare_at_price'] ?? null,
            'currency' => $data['currency'],
            'seat_limit' => $data['seat_limit'] ?? null,
            'is_active' => (bool) ($data['is_active'] ?? true),
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->saveTranslations($product, $data['translations']);
        $this->syncBundle($product, $data['course_ids'] ?? []);

        Audit::log('product.updated', $product);

        return back()->with('success', __('Product saved.'));
    }

    public function destroy(Product $product): RedirectResponse
    {
        abort_unless(auth()->user()->isAdmin(), 403);

        $product->update(['is_active' => false]);
        $product->delete();

        Audit::log('product.deleted', $product);

        return redirect()->route('admin.products.index')->with('success', __('Product archived.'));
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'slug' => ['nullable', 'string', 'max:160', 'alpha_dash'],
            'type' => ['required', Rule::in(['course', 'bundle', 'family', 'subscription'])],
            'course_id' => ['nullable', 'integer', 'exists:courses,id'],
            'course_ids' => ['nullable', 'array'],
            'course_ids.*' => ['integer', 'exists:courses,id'],
            'price' => ['required', 'numeric', 'min:0', 'max:99999'],
            'compare_at_price' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'currency' => ['required', Rule::in(config('lma.supported_currencies'))],
            'seat_limit' => ['nullable', 'integer', 'min:1', 'max:20'],
            'is_active' => ['boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'translations' => ['required', 'array'],
            'translations.ar.name' => ['required', 'string', 'max:255'],
            'translations.ar.description' => ['nullable', 'string', 'max:2000'],
            'translations.ar.features' => ['nullable', 'array'],
            'translations.ar.features.*' => ['string', 'max:255'],
            'translations.en.name' => ['required', 'string', 'max:255'],
            'translations.en.description' => ['nullable', 'string', 'max:2000'],
            'translations.en.features' => ['nullable', 'array'],
            'translations.en.features.*' => ['string', 'max:255'],
            'translations.fr.name' => ['nullable', 'string', 'max:255'],
        ]);
    }

    private function saveTranslations(Product $product, array $translations): void
    {
        foreach ($translations as $locale => $values) {
            if (blank($values['name'] ?? null)) {
                continue;
            }

            $product->translations()->updateOrCreate(
                ['locale' => $locale],
                [
                    'name' => $values['name'],
                    'description' => $values['description'] ?? null,
                    'features' => array_values(array_filter($values['features'] ?? [])),
                ],
            );
        }
    }

    private function syncBundle(Product $product, array $courseIds): void
    {
        if ($product->type !== 'bundle') {
            $product->bundleItems()->delete();

            return;
        }

        $product->bundleItems()->whereNotIn('course_id', $courseIds)->delete();

        foreach (array_values(array_unique($courseIds)) as $index => $courseId) {
            BundleItem::updateOrCreate(
                ['bundle_product_id' => $product->id, 'course_id' => $courseId],
                ['sort_order' => $index],
            );
        }
    }

    private function courses()
    {
        return Course::query()
            ->with('translations')
            ->orderBy('slug')
            ->get()
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'title' => $course->translation('en')?->title,
                'title_ar' => $course->translation('ar')?->title,
            ]);
    }

    private function uniqueSlug(string $value): string
    {
        $base = Str::slug($value) ?: 'product';
        $slug = $base;
        $i = 2;

        while (Product::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }
}
