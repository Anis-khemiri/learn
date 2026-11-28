<?php

namespace App\Domain\Catalog;

use App\Models\Course;
use App\Models\ContentReview;
use App\Models\Lesson;
use App\Support\Arabic;
use App\Support\Audit;

/**
 * Server-side publication gate. Frontend checks are cosmetic; this class is the
 * only path that may set a course live.
 */
final class PublishGuard
{
    /**
     * @return array<int, string> human-readable blocking reasons
     */
    public function blockers(Course $course): array
    {
        $course->loadMissing(['lessons.translations', 'lessons.video', 'lessons.reviews']);

        $blockers = [];

        if ($course->lessons->isEmpty()) {
            $blockers[] = __('The course has no lessons.');

            return $blockers;
        }

        foreach ($course->lessons as $lesson) {
            $label = $lesson->translation('ar')?->title ?? "#{$lesson->id}";

            $arabic = $lesson->translation('ar');

            if (! $arabic || blank($arabic->title)) {
                $blockers[] = __('Lesson :lesson has no Arabic title.', ['lesson' => $label]);
            }

            if (! $lesson->is_preview && ! $lesson->video?->isReady()) {
                $blockers[] = __('Lesson :lesson has no ready video.', ['lesson' => $label]);
            }

            if (config('lma.require_content_reviews', true)) {
                $approved = $lesson->reviews
                    ->where('decision', 'approved')
                    ->pluck('stage')
                    ->unique()
                    ->all();

                $missing = array_diff(ContentReview::STAGES, $approved);

                if ($missing !== []) {
                    $blockers[] = __('Lesson :lesson is missing :stages review approval.', [
                        'lesson' => $label,
                        'stages' => implode(', ', $missing),
                    ]);
                }
            }

            if ($arabic?->script_ar && Arabic::tashkeelCoverage($arabic->script_ar) < (float) config('lma.min_tashkeel_coverage', 70)) {
                $blockers[] = __('Lesson :lesson script is below the required tashkeel coverage.', ['lesson' => $label]);
            }
        }

        return $blockers;
    }

    public function canPublish(Course $course): bool
    {
        return $this->blockers($course) === [];
    }

    public function publish(Course $course, ?int $actorId = null): Course
    {
        $blockers = $this->blockers($course);

        if ($blockers !== []) {
            throw new \DomainException(implode(' ', $blockers));
        }

        $course->update([
            'status' => 'published',
            'published_at' => $course->published_at ?? now(),
        ]);

        $course->lessons()->update([
            'status' => 'published',
            'published_at' => now(),
        ]);

        Audit::log('course.published', $course, [], ['status' => 'published']);

        return $course->refresh();
    }

    public function unpublish(Course $course): Course
    {
        $course->update(['status' => 'draft', 'published_at' => null]);
        Audit::log('course.unpublished', $course, ['status' => 'published'], ['status' => 'draft']);

        return $course->refresh();
    }
}
