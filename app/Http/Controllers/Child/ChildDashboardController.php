<?php

namespace App\Http\Controllers\Child;

use App\Domain\Identity\ChildSession;
use App\Domain\Learning\AccessService;
use App\Http\Controllers\Controller;
use App\Models\CourseProgress;
use App\Models\Enrollment;
use App\Models\LearningActivity;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\Quiz;
use Inertia\Inertia;
use Inertia\Response;

class ChildDashboardController extends Controller
{
    public function __invoke(ChildSession $childSession, AccessService $access): Response
    {
        $child = $childSession->child();
        $locale = app()->getLocale();

        $courses = $access->enrolledCourses($child);

        $progressByCourse = CourseProgress::query()
            ->where('child_id', $child->id)
            ->whereIn('course_id', $courses->pluck('id'))
            ->get()
            ->keyBy('course_id');

        $continue = LessonProgress::query()
            ->where('child_id', $child->id)
            ->where('status', 'in_progress')
            ->with(['lesson.course.translations', 'lesson.translations'])
            ->latest('updated_at')
            ->first();

        $badges = $child->badges()->with('badge')->get();

        return Inertia::render('child/dashboard', [
            'child' => [
                'id' => $child->id,
                'display_name' => $child->display_name,
                'avatar_key' => $child->avatar_key,
                'age_group' => $child->ageGroup?->code,
            ],
            'courses' => $courses->map(function ($course) use ($progressByCourse, $locale) {
                $progress = $progressByCourse->get($course->id);

                return [
                    'id' => $course->id,
                    'slug' => $course->slug,
                    'title' => $course->translation('ar')?->title ?? $course->translation($locale)?->title,
                    'title_interface' => $course->translation($locale)?->title,
                    'thumbnail' => $course->thumbnail_path,
                    'lessons_count' => $course->lessons()->where('status', 'published')->count(),
                    'percent' => $progress?->percent ?? 0,
                    'completed' => $progress?->completed_at !== null,
                    'last_lesson_id' => $progress?->last_lesson_id,
                ];
            }),
            'continue' => $continue ? [
                'course_slug' => $continue->lesson?->course?->slug,
                'course_title' => $continue->lesson?->course?->translation('ar')?->title,
                'lesson_id' => $continue->lesson_id,
                'lesson_title' => $continue->lesson?->translation('ar')?->title,
                'position' => $continue->last_position_seconds,
                'duration' => $continue->lesson?->duration_seconds,
            ] : null,
            'stats' => [
                'lessons_completed' => LessonProgress::query()->where('child_id', $child->id)->where('status', 'completed')->count(),
                'courses_completed' => CourseProgress::query()->where('child_id', $child->id)->whereNotNull('completed_at')->count(),
                'badges' => $badges->count(),
                'certificates' => $child->certificates()->whereNull('revoked_at')->count(),
            ],
            'badges' => $badges->map(fn ($award) => [
                'code' => $award->badge?->code,
                'name' => $award->badge?->name_ar,
                'icon' => $award->badge?->icon,
                'awarded_at' => $award->awarded_at?->toDateString(),
            ]),
            'quizzes' => $this->availableQuizzes($child, $courses->pluck('id')),
            'activity' => LearningActivity::query()
                ->where('child_id', $child->id)
                ->latest('occurred_at')
                ->limit(5)
                ->get()
                ->map(fn (LearningActivity $item) => [
                    'type' => $item->type,
                    'occurred_at' => $item->occurred_at?->diffForHumans(),
                ]),
        ]);
    }

    public function badges(ChildSession $childSession): Response
    {
        $child = $childSession->child();

        return Inertia::render('child/badges', [
            'badges' => $child->badges()->with('badge')->get()->map(fn ($award) => [
                'code' => $award->badge?->code,
                'name' => $award->badge?->name_ar,
                'description' => $award->badge?->description_ar,
                'icon' => $award->badge?->icon,
                'awarded_at' => $award->awarded_at?->toDateString(),
            ]),
        ]);
    }

    private function availableQuizzes($child, $courseIds): array
    {
        $lessonIds = Lesson::query()->whereIn('course_id', $courseIds)->where('status', 'published')->select('id');

        return Quiz::query()
            ->where('status', 'published')
            ->where(function ($query) use ($lessonIds, $courseIds) {
                $query->where(function ($q) use ($lessonIds) {
                    $q->where('quizable_type', Lesson::class)->whereIn('quizable_id', $lessonIds);
                })->orWhere(function ($q) use ($courseIds) {
                    $q->where('quizable_type', \App\Models\Course::class)->whereIn('quizable_id', $courseIds);
                });
            })
            ->with('translations')
            ->limit(6)
            ->get()
            ->map(fn (Quiz $quiz) => [
                'id' => $quiz->id,
                'title' => $quiz->translation('ar')?->title,
                'questions' => $quiz->questions()->count(),
                'best' => (int) ($child->quizAttempts()->where('quiz_id', $quiz->id)->max('score') ?? 0),
            ])->all();
    }
}
