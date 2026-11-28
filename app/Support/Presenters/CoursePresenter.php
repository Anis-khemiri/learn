<?php

namespace App\Support\Presenters;

use App\Models\Course;
use App\Models\ChildProfile;
use App\Models\Lesson;
use App\Support\Money;

final class CoursePresenter
{
    public static function card(Course $course, ?string $locale = null): array
    {
        $locale ??= app()->getLocale();
        $translation = $course->translation($locale);
        $product = $course->product;

        return [
            'id' => $course->id,
            'slug' => $course->slug,
            'title' => $translation?->title,
            'title_ar' => $course->arabic()?->title,
            'subtitle' => $translation?->subtitle,
            'short_description' => $translation?->short_description,
            'thumbnail' => $course->thumbnail_path,
            'is_featured' => $course->is_featured,
            'status' => $course->status,
            'age_group' => $course->ageGroup ? [
                'code' => $course->ageGroup->code,
                'name' => $course->ageGroup->name($locale),
                'min_age' => $course->ageGroup->min_age,
                'max_age' => $course->ageGroup->max_age,
            ] : null,
            'category' => $course->category ? [
                'slug' => $course->category->slug,
                'name' => $course->category->translation($locale)?->name,
            ] : null,
            'lessons_count' => (int) ($course->lessons_count ?? $course->lessons()->count()),
            'minutes' => (int) round((int) ($course->lessons_sum_duration_seconds ?? $course->lessons()->sum('duration_seconds')) / 60),
            'price' => $product ? [
                'amount' => (float) $product->price,
                'currency' => $product->currency,
                'formatted' => Money::format($product->price, $product->currency, $locale),
                'compare_at' => $product->compare_at_price ? (float) $product->compare_at_price : null,
            ] : null,
            'product_slug' => $product?->slug,
        ];
    }

    public static function detail(Course $course, ?string $locale = null, ?ChildProfile $child = null): array
    {
        $locale ??= app()->getLocale();
        $translation = $course->translation($locale);
        $arabic = $course->arabic();

        $course->loadMissing([
            'sections.translations',
            'sections.lessons.translations',
            'sections.lessons.video',
            'product.translations',
            'instructor',
        ]);

        $enrolled = false;

        if ($child) {
            $enrolled = \App\Models\Enrollment::query()
                ->where('child_id', $child->id)
                ->where('course_id', $course->id)
                ->active()
                ->exists();
        }

        return [
            ...self::card($course, $locale),
            'description' => $translation?->description,
            'objectives' => $translation?->objectives ?? [],
            'objectives_ar' => $arabic?->objectives ?? [],
            'certificate_enabled' => $course->certificate_enabled,
            'estimated_minutes' => $course->estimated_minutes,
            'instructor' => $course->instructor?->name,
            'enrolled' => $enrolled,
            'product' => $course->product ? [
                'id' => $course->product->id,
                'slug' => $course->product->slug,
                'name' => $course->product->translation($locale)?->name,
                'features' => $course->product->translation($locale)?->features ?? [],
                'price' => (float) $course->product->price,
                'currency' => $course->product->currency,
                'formatted' => Money::format($course->product->price, $course->product->currency, $locale),
            ] : null,
            'sections' => $course->sections->map(fn ($section) => [
                'id' => $section->id,
                'title' => $section->translation($locale)?->title,
                'title_ar' => $section->translation('ar')?->title,
                'lessons' => $section->lessons->map(fn (Lesson $lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->translation($locale)?->title,
                    'title_ar' => $lesson->translation('ar')?->title,
                    'duration_seconds' => $lesson->duration_seconds,
                    'is_preview' => $lesson->is_preview,
                    'has_video' => (bool) $lesson->video?->provider_video_id,
                ])->values(),
            ])->values(),
        ];
    }
}
