<?php

namespace App\Domain\Learning;

use App\Models\Badge;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\CourseProgress;
use App\Models\LearningActivity;
use App\Models\Lesson;
use App\Models\LessonProgress;

final class ProgressService
{
    public function __construct(private readonly CertificateService $certificates) {}

    /**
     * Record a playback heartbeat. Position is clamped server-side and the
     * "completed" flag is never trusted from the client.
     */
    public function recordPosition(
        ChildProfile $child,
        Lesson $lesson,
        int $positionSeconds,
        ?int $watchedSeconds = null,
        float $rate = 1.0,
    ): LessonProgress {
        $duration = max(0, (int) $lesson->duration_seconds);
        $position = max(0, $duration > 0 ? min($positionSeconds, $duration) : $positionSeconds);
        $watched = $watchedSeconds !== null
            ? max(0, $duration > 0 ? min($watchedSeconds, $duration) : $watchedSeconds)
            : $position;

        $progress = LessonProgress::firstOrNew([
            'child_id' => $child->id,
            'lesson_id' => $lesson->id,
        ]);

        $progress->started_at ??= now();
        $progress->last_position_seconds = $position;
        $progress->watched_seconds = max((int) $progress->watched_seconds, $watched);
        $progress->playback_rate = max(0.5, min(2, $rate));
        $progress->status = $progress->status === 'completed' ? 'completed' : 'in_progress';
        $progress->save();

        if ($progress->status !== 'completed' && $this->meetsCompletionRule($lesson, $progress)) {
            $this->complete($child, $lesson);
            $progress->refresh();
        }

        return $progress;
    }

    public function meetsCompletionRule(Lesson $lesson, LessonProgress $progress): bool
    {
        $threshold = $lesson->completionThreshold();
        $duration = (int) $lesson->duration_seconds;

        if ($duration <= 0) {
            return false;
        }

        $watchedPercent = (int) round($progress->watched_seconds / $duration * 100);

        return $watchedPercent >= $threshold
            || $progress->last_position_seconds >= max(0, $duration - 5);
    }

    public function complete(ChildProfile $child, Lesson $lesson): LessonProgress
    {
        $progress = LessonProgress::firstOrNew([
            'child_id' => $child->id,
            'lesson_id' => $lesson->id,
        ]);

        if ($progress->status === 'completed') {
            return $progress;
        }

        $progress->status = 'completed';
        $progress->completed_at = now();
        $progress->started_at ??= now();
        $progress->save();

        $this->log($child, 'lesson_completed', $lesson, ['lesson_id' => $lesson->id]);

        if ($lesson->course) {
            $this->recalculateCourse($child, $lesson->course, $lesson);
        }

        $this->award($child, 'first_lesson', fn () => $child->lessonProgress()->where('status', 'completed')->count() >= 1);

        return $progress;
    }

    public function recalculateCourse(ChildProfile $child, Course $course, ?Lesson $lastLesson = null): CourseProgress
    {
        $total = $course->lessons()->where('status', 'published')->count();
        $completed = LessonProgress::query()
            ->where('child_id', $child->id)
            ->where('status', 'completed')
            ->whereIn('lesson_id', $course->lessons()->where('status', 'published')->select('id'))
            ->count();

        $percent = $total > 0 ? (int) floor($completed / $total * 100) : 0;

        $progress = CourseProgress::firstOrNew([
            'child_id' => $child->id,
            'course_id' => $course->id,
        ]);

        $progress->lessons_total = $total;
        $progress->lessons_completed = $completed;
        $progress->percent = $percent;
        $progress->last_lesson_id = $lastLesson?->id ?? $progress->last_lesson_id;
        $progress->started_at ??= now();

        $justCompleted = $percent >= 100 && $progress->completed_at === null;

        if ($justCompleted) {
            $progress->completed_at = now();
        }

        $progress->save();

        if ($justCompleted) {
            $this->log($child, 'course_completed', $course, ['course_id' => $course->id]);
            $this->award($child, 'course_finished', fn () => true);

            if ($course->certificate_enabled) {
                $this->certificates->issueIfEligible($child, $course);
            }
        }

        return $progress;
    }

    public function award(ChildProfile $child, string $badgeCode, callable $condition): void
    {
        $badge = Badge::where('code', $badgeCode)->where('is_active', true)->first();

        if (! $badge || ! $condition()) {
            return;
        }

        $child->badges()->firstOrCreate(
            ['badge_id' => $badge->id],
            ['awarded_at' => now()],
        );
    }

    public function log(ChildProfile $child, string $type, ?object $subject = null, array $metadata = []): void
    {
        LearningActivity::create([
            'child_id' => $child->id,
            'type' => $type,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject->id ?? null,
            'metadata' => $metadata ?: null,
            'occurred_at' => now(),
        ]);
    }
}
