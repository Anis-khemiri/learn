<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\AgeGroup;
use App\Models\Course;
use App\Models\Faq;
use App\Models\Post;
use App\Models\Testimonial;
use App\Support\Presenters\CoursePresenter;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $locale = app()->getLocale();

        $featured = Course::query()
            ->published()
            ->featured()
            ->with(['translations', 'ageGroup', 'category.translations', 'product'])
            ->withCount('lessons')
            ->withSum('lessons', 'duration_seconds')
            ->orderBy('sort_order')
            ->limit(3)
            ->get();

        $ageGroups = AgeGroup::query()
            ->where('is_active', true)
            ->withCount(['courses' => fn ($query) => $query->published()])
            ->orderBy('sort_order')
            ->get();

        return Inertia::render('public/home', [
            'featuredCourses' => $featured->map(fn (Course $course) => CoursePresenter::card($course, $locale)),
            'ageGroups' => $ageGroups->map(fn (AgeGroup $group) => [
                'code' => $group->code,
                'name' => $group->name($locale),
                'name_ar' => $group->name_ar,
                'min_age' => $group->min_age,
                'max_age' => $group->max_age,
                'courses_count' => $group->courses_count,
            ]),
            'testimonials' => Testimonial::query()
                ->where('is_active', true)
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->limit(3)
                ->get(['parent_name', 'country', 'quote_en', 'quote_ar', 'rating']),
            'faqs' => Faq::query()
                ->active()
                ->with('translations')
                ->limit(5)
                ->get()
                ->map(fn (Faq $faq) => [
                    'question' => $faq->translation($locale)?->question,
                    'answer' => $faq->translation($locale)?->answer,
                ]),
            'posts' => Post::query()
                ->published()
                ->with('translations')
                ->latest('published_at')
                ->limit(3)
                ->get()
                ->map(fn (Post $post) => [
                    'slug' => $post->slug,
                    'title' => $post->translation($locale)?->title,
                    'excerpt' => $post->translation($locale)?->excerpt,
                    'published_at' => $post->published_at?->toDateString(),
                ]),
            'stats' => [
                'courses' => Course::query()->published()->count(),
                'lessons' => \App\Models\Lesson::query()->where('status', 'published')->count(),
                'minutes' => (int) round(\App\Models\Lesson::query()->where('status', 'published')->sum('duration_seconds') / 60),
            ],
        ]);
    }
}
