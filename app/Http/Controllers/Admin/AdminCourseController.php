<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Catalog\PublishGuard;
use App\Http\Controllers\Controller;
use App\Models\AgeGroup;
use App\Models\Category;
use App\Models\Course;
use App\Models\CourseTranslation;
use App\Models\Product;
use App\Support\Arabic;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminCourseController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', Course::class);

        $query = Course::query()
            ->with(['translations', 'ageGroup', 'category.translations', 'product'])
            ->withCount('lessons');

        if ($search = trim((string) $request->query('q'))) {
            $needle = '%'.Arabic::normalize($search).'%';
            $query->whereHas('translations', fn ($q) => $q->where('title_search', 'like', $needle));
        }

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return Inertia::render('admin/courses/index', [
            'courses' => $query->latest()->paginate(12)->withQueryString()->through(fn (Course $course) => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title' => $course->translation('en')?->title,
                'title_ar' => $course->arabic()?->title,
                'status' => $course->status,
                'is_featured' => $course->is_featured,
                'lessons_count' => $course->lessons_count,
                'age_group' => $course->ageGroup?->name_en,
                'price' => $course->product ? (float) $course->product->price : null,
                'currency' => $course->product?->currency,
                'published_at' => $course->published_at?->toDateString(),
            ]),
            'filters' => ['q' => $request->query('q'), 'status' => $request->query('status')],
            'statuses' => ['draft', 'in_review', 'approved', 'published', 'archived'],
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Course::class);

        return Inertia::render('admin/courses/form', [
            'course' => null,
            'ageGroups' => $this->ageGroups(),
            'categories' => $this->categories(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', Course::class);

        $data = $this->validated($request);

        $course = Course::create([
            'slug' => $this->uniqueSlug($data['slug'] ?? $data['translations']['en']['title']),
            'category_id' => $data['category_id'] ?? null,
            'age_group_id' => $data['age_group_id'] ?? null,
            'instructor_id' => $request->user()->id,
            'created_by' => $request->user()->id,
            'status' => 'draft',
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'estimated_minutes' => $data['estimated_minutes'] ?? 0,
            'certificate_enabled' => (bool) ($data['certificate_enabled'] ?? true),
            'completion_threshold' => $data['completion_threshold'] ?? 90,
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->saveTranslations($course, $data['translations']);

        if (isset($data['price'])) {
            $this->syncProduct($course, (float) $data['price'], $data['currency'] ?? 'USD');
        }

        Audit::log('course.created', $course);

        return redirect()->route('admin.courses.curriculum', $course)->with('success', __('Course created.'));
    }

    public function edit(Course $course): Response
    {
        $this->authorize('update', $course);

        $course->load(['translations', 'product']);

        return Inertia::render('admin/courses/form', [
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'category_id' => $course->category_id,
                'age_group_id' => $course->age_group_id,
                'status' => $course->status,
                'is_featured' => $course->is_featured,
                'estimated_minutes' => $course->estimated_minutes,
                'certificate_enabled' => $course->certificate_enabled,
                'completion_threshold' => $course->completion_threshold,
                'sort_order' => $course->sort_order,
                'price' => $course->product ? (float) $course->product->price : null,
                'currency' => $course->product?->currency ?? 'USD',
                'translations' => $course->translations->mapWithKeys(fn (CourseTranslation $t) => [
                    $t->locale => [
                        'title' => $t->title,
                        'subtitle' => $t->subtitle,
                        'short_description' => $t->short_description,
                        'description' => $t->description,
                        'objectives' => $t->objectives ?? [],
                    ],
                ]),
            ],
            'ageGroups' => $this->ageGroups(),
            'categories' => $this->categories(),
        ]);
    }

    public function update(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $data = $this->validated($request);

        $course->update([
            'slug' => $course->slug,
            'category_id' => $data['category_id'] ?? null,
            'age_group_id' => $data['age_group_id'] ?? null,
            'is_featured' => (bool) ($data['is_featured'] ?? false),
            'estimated_minutes' => $data['estimated_minutes'] ?? 0,
            'certificate_enabled' => (bool) ($data['certificate_enabled'] ?? true),
            'completion_threshold' => $data['completion_threshold'] ?? 90,
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        $this->saveTranslations($course, $data['translations']);

        if (isset($data['price'])) {
            $this->syncProduct($course, (float) $data['price'], $data['currency'] ?? 'USD');
        }

        Audit::log('course.updated', $course);

        return back()->with('success', __('Course saved.'));
    }

    public function destroy(Course $course): RedirectResponse
    {
        $this->authorize('delete', $course);

        $course->delete();
        Audit::log('course.deleted', $course);

        return redirect()->route('admin.courses.index')->with('success', __('Course archived.'));
    }

    public function publish(Course $course, PublishGuard $guard): RedirectResponse
    {
        $this->authorize('publish', $course);

        try {
            $guard->publish($course, auth()->id());
        } catch (\DomainException $e) {
            return back()->with('error', $e->getMessage());
        }

        return back()->with('success', __('Course published.'));
    }

    public function unpublish(Course $course, PublishGuard $guard): RedirectResponse
    {
        $this->authorize('publish', $course);

        $guard->unpublish($course);

        return back()->with('success', __('Course moved back to draft.'));
    }

    public function duplicate(Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $copy = $course->replicate(['public_id', 'slug', 'published_at']);
        $copy->slug = $this->uniqueSlug($course->slug.'-copy');
        $copy->status = 'draft';
        $copy->published_at = null;
        $copy->save();

        foreach ($course->sections as $section) {
            $newSection = $section->replicate();
            $newSection->course_id = $copy->id;
            $newSection->save();

            foreach ($section->translations as $translation) {
                $newSection->translations()->create($translation->only(['locale', 'title', 'description']));
            }

            foreach ($section->lessons as $lesson) {
                $newLesson = $lesson->replicate();
                $newLesson->course_id = $copy->id;
                $newLesson->section_id = $newSection->id;
                $newLesson->status = 'draft';
                $newLesson->published_at = null;
                $newLesson->save();

                foreach ($lesson->translations as $translation) {
                    $newLesson->translations()->create($translation->only([
                        'locale', 'title', 'description', 'script_ar', 'narration_ar',
                        'objectives', 'activity_instructions', 'title_search',
                    ]));
                }
            }
        }

        return redirect()->route('admin.courses.edit', $copy)->with('success', __('Course duplicated as a draft.'));
    }

    public function curriculum(Course $course, PublishGuard $guard): Response
    {
        $this->authorize('update', $course);

        $course->load([
            'translations',
            'sections.translations',
            'sections.lessons.translations',
            'sections.lessons.video',
            'sections.lessons.quizzes',
        ]);

        return Inertia::render('admin/courses/curriculum', [
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title' => $course->translation('en')?->title,
                'title_ar' => $course->arabic()?->title,
                'status' => $course->status,
            ],
            'sections' => $course->sections->map(fn ($section) => [
                'id' => $section->id,
                'title' => $section->translation('en')?->title,
                'title_ar' => $section->translation('ar')?->title,
                'sort_order' => $section->sort_order,
                'lessons' => $section->lessons->map(fn ($lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->translation('en')?->title,
                    'title_ar' => $lesson->translation('ar')?->title,
                    'status' => $lesson->status,
                    'duration_seconds' => $lesson->duration_seconds,
                    'is_preview' => $lesson->is_preview,
                    'has_video' => (bool) $lesson->video?->provider_video_id,
                    'quiz_id' => $lesson->quizzes->first()?->id,
                    'sort_order' => $lesson->sort_order,
                ])->values(),
            ])->values(),
            'blockers' => $guard->blockers($course),
        ]);
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'slug' => ['nullable', 'string', 'max:160', 'alpha_dash'],
            'category_id' => ['nullable', 'integer', 'exists:categories,id'],
            'age_group_id' => ['nullable', 'integer', 'exists:age_groups,id'],
            'is_featured' => ['boolean'],
            'estimated_minutes' => ['nullable', 'integer', 'min:0', 'max:10000'],
            'certificate_enabled' => ['boolean'],
            'completion_threshold' => ['nullable', 'integer', 'min:1', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:99999'],
            'currency' => ['nullable', Rule::in(config('lma.supported_currencies'))],
            'translations' => ['required', 'array'],
            'translations.ar.title' => ['required', 'string', 'max:255'],
            'translations.ar.short_description' => ['required', 'string', 'max:600'],
            'translations.ar.description' => ['required', 'string', 'max:20000'],
            'translations.en.title' => ['required', 'string', 'max:255'],
            'translations.en.short_description' => ['required', 'string', 'max:600'],
            'translations.en.description' => ['required', 'string', 'max:20000'],
            'translations.fr.title' => ['nullable', 'string', 'max:255'],
            'translations.fr.short_description' => ['nullable', 'string', 'max:600'],
            'translations.fr.description' => ['nullable', 'string', 'max:20000'],
            'translations.*.subtitle' => ['nullable', 'string', 'max:255'],
            'translations.*.objectives' => ['nullable', 'array'],
            'translations.*.objectives.*' => ['string', 'max:255'],
        ]);
    }

    private function saveTranslations(Course $course, array $translations): void
    {
        foreach ($translations as $locale => $values) {
            if (blank($values['title'] ?? null)) {
                continue;
            }

            $course->translations()->updateOrCreate(
                ['locale' => $locale],
                [
                    'title' => $values['title'],
                    'subtitle' => $values['subtitle'] ?? null,
                    'short_description' => $values['short_description'] ?? '',
                    'description' => $values['description'] ?? '',
                    'objectives' => array_values(array_filter($values['objectives'] ?? [])),
                    'title_search' => Arabic::normalize($values['title']),
                ],
            );
        }
    }

    private function syncProduct(Course $course, float $price, string $currency): void
    {
        $product = $course->product ?? new Product([
            'slug' => $course->slug,
            'type' => 'course',
            'course_id' => $course->id,
        ]);

        $product->fill([
            'course_id' => $course->id,
            'price' => $price,
            'currency' => $currency,
            'is_active' => true,
        ])->save();

        if ($product->translations()->count() === 0) {
            foreach ($course->translations as $translation) {
                $product->translations()->create([
                    'locale' => $translation->locale,
                    'name' => $translation->title,
                    'description' => $translation->short_description,
                ]);
            }
        }
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'course';
        $slug = $base;
        $i = 2;

        while (Course::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    private function ageGroups()
    {
        return AgeGroup::orderBy('sort_order')->get(['id', 'name_en', 'name_ar', 'min_age', 'max_age']);
    }

    private function categories()
    {
        return Category::with('translations')->get()->map(fn (Category $category) => [
            'id' => $category->id,
            'name' => $category->translation('en')?->name,
            'name_ar' => $category->translation('ar')?->name,
        ]);
    }
}
