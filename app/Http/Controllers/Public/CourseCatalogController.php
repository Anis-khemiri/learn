<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AgeGroup;
use App\Models\Category;
use App\Models\Course;
use App\Support\Arabic;
use App\Support\Presenters\CoursePresenter;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseCatalogController extends Controller
{
    public function index(Request $request): Response
    {
        $locale = app()->getLocale();
        $query = Course::query()
            ->published()
            ->with(['translations', 'ageGroup', 'category.translations', 'product'])
            ->withCount('lessons')
            ->withSum('lessons', 'duration_seconds');

        if ($search = trim((string) $request->query('q'))) {
            $needle = '%'.Arabic::normalize($search).'%';
            $query->whereHas('translations', function ($q) use ($needle) {
                $q->where('title_search', 'like', $needle)->orWhere('title', 'like', $needle);
            });
        }

        if ($age = $request->query('age')) {
            $query->whereHas('ageGroup', fn ($q) => $q->where('code', $age));
        }

        if ($category = $request->query('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $category));
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        $courses = $query->orderByDesc('is_featured')->orderBy('sort_order')->paginate(9)->withQueryString();

        return Inertia::render('public/courses/index', [
            'courses' => $courses->through(fn (Course $course) => CoursePresenter::card($course, $locale)),
            'filters' => [
                'q' => $request->query('q'),
                'age' => $request->query('age'),
                'category' => $request->query('category'),
                'featured' => $request->boolean('featured'),
            ],
            'ageGroups' => $this->ageGroups($locale),
            'categories' => $this->categories($locale),
        ]);
    }

    public function byAge(AgeGroup $ageGroup): Response
    {
        $locale = app()->getLocale();

        $courses = Course::query()
            ->published()
            ->where('age_group_id', $ageGroup->id)
            ->with(['translations', 'ageGroup', 'category.translations', 'product'])
            ->withCount('lessons')
            ->withSum('lessons', 'duration_seconds')
            ->orderBy('sort_order')
            ->paginate(9);

        return Inertia::render('public/courses/by-age', [
            'ageGroup' => [
                'code' => $ageGroup->code,
                'name' => $ageGroup->name($locale),
                'name_ar' => $ageGroup->name_ar,
                'min_age' => $ageGroup->min_age,
                'max_age' => $ageGroup->max_age,
            ],
            'courses' => $courses->through(fn (Course $course) => CoursePresenter::card($course, $locale)),
            'ageGroups' => $this->ageGroups($locale),
        ]);
    }

    public function show(Course $course): Response
    {
        abort_unless($course->isPublished() || (auth()->user()?->isStaff() ?? false), 404);

        $locale = app()->getLocale();
        $child = null;

        if (auth()->check()) {
            $child = app(\App\Domain\Identity\ChildSession::class)->child();
        }

        return Inertia::render('public/courses/show', [
            'course' => CoursePresenter::detail($course, $locale, $child),
            'related' => Course::query()
                ->published()
                ->whereKeyNot($course->id)
                ->where('age_group_id', $course->age_group_id)
                ->with(['translations', 'ageGroup', 'category.translations', 'product'])
                ->withCount('lessons')
                ->withSum('lessons', 'duration_seconds')
                ->limit(3)
                ->get()
                ->map(fn (Course $c) => CoursePresenter::card($c, $locale)),
        ]);
    }

    private function ageGroups(string $locale)
    {
        return AgeGroup::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get()
            ->map(fn (AgeGroup $group) => [
                'code' => $group->code,
                'name' => $group->name($locale),
                'min_age' => $group->min_age,
                'max_age' => $group->max_age,
            ]);
    }

    private function categories(string $locale)
    {
        return Category::query()
            ->where('is_active', true)
            ->with('translations')
            ->orderBy('sort_order')
            ->get()
            ->map(fn (Category $category) => [
                'slug' => $category->slug,
                'name' => $category->translation($locale)?->name,
            ]);
    }
}
