<?php

namespace App\Http\Controllers\Parent;

use App\Domain\Identity\ChildSession;
use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use App\Models\CourseProgress;
use App\Models\Enrollment;
use App\Models\LearningActivity;
use App\Models\QuizAttempt;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ParentDashboardController extends Controller
{
    public function __invoke(Request $request, ChildSession $childSession): Response
    {
        $user = $request->user();
        $locale = app()->getLocale();

        $children = $user->children()
            ->where('status', '!=', 'archived')
            ->with('ageGroup')
            ->withCount(['enrollments' => fn ($q) => $q->active()])
            ->orderBy('created_at')
            ->get();

        $childIds = $children->pluck('id');

        $progress = CourseProgress::query()
            ->whereIn('child_id', $childIds)
            ->with(['course.translations', 'child'])
            ->orderByDesc('updated_at')
            ->limit(6)
            ->get();

        $attempts = QuizAttempt::query()
            ->whereIn('child_id', $childIds)
            ->whereIn('status', ['graded', 'submitted'])
            ->with(['quiz.translations', 'child'])
            ->latest('submitted_at')
            ->limit(5)
            ->get();

        $activity = LearningActivity::query()
            ->whereIn('child_id', $childIds)
            ->with('child')
            ->latest('occurred_at')
            ->limit(8)
            ->get();

        return Inertia::render('parent/dashboard', [
            'children' => $children->map(fn (ChildProfile $child) => [
                'id' => $child->id,
                'public_id' => $child->public_id,
                'display_name' => $child->display_name,
                'avatar_key' => $child->avatar_key,
                'age' => $child->age(),
                'age_group' => $child->ageGroup?->name($locale),
                'courses_count' => $child->enrollments_count,
                'last_active_at' => $child->last_active_at?->diffForHumans(),
                'active' => $childSession->id() === $child->id,
            ]),
            'stats' => [
                'children' => $children->count(),
                'courses' => Enrollment::query()
                    ->whereIn('child_id', $childIds)
                    ->active()
                    ->distinct('course_id')
                    ->count('course_id'),
                'learning_minutes' => (int) round(\App\Models\LessonProgress::query()
                    ->whereIn('child_id', $childIds)
                    ->sum('watched_seconds') / 60),
                'certificates' => \App\Models\Certificate::query()
                    ->whereIn('child_id', $childIds)
                    ->whereNull('revoked_at')
                    ->count(),
            ],
            'progress' => $progress->map(fn (CourseProgress $row) => [
                'child_name' => $row->child?->display_name,
                'course_title' => $row->course?->translation($locale)?->title,
                'course_slug' => $row->course?->slug,
                'percent' => $row->percent,
                'completed' => $row->completed_at !== null,
                'updated_at' => $row->updated_at?->diffForHumans(),
            ]),
            'attempts' => $attempts->map(fn (QuizAttempt $attempt) => [
                'child_name' => $attempt->child?->display_name,
                'quiz_title' => $attempt->quiz?->translation($locale)?->title,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'passed' => $attempt->passed,
                'date' => $attempt->submitted_at?->toDateString(),
            ]),
            'activity' => $activity->map(fn (LearningActivity $item) => [
                'child_name' => $item->child?->display_name,
                'type' => $item->type,
                'occurred_at' => $item->occurred_at?->diffForHumans(),
            ]),
        ]);
    }
}
