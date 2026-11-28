<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentReview;
use App\Models\Course;
use App\Models\Lesson;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AdminReviewController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->isStaff(), 403);

        $lessons = Lesson::query()
            ->whereIn('status', ['draft', 'in_review', 'approved'])
            ->with(['translations', 'course.translations', 'reviews.reviewer'])
            ->orderBy('updated_at')
            ->paginate(20);

        return Inertia::render('admin/reviews/index', [
            'lessons' => $lessons->through(fn (Lesson $lesson) => [
                'id' => $lesson->id,
                'title' => $lesson->translation('en')?->title,
                'title_ar' => $lesson->translation('ar')?->title,
                'course' => $lesson->course?->translation('en')?->title,
                'status' => $lesson->status,
                'updated_at' => $lesson->updated_at?->diffForHumans(),
                'reviews' => $lesson->reviews->map(fn (ContentReview $review) => [
                    'id' => $review->id,
                    'stage' => $review->stage,
                    'decision' => $review->decision,
                    'reviewer' => $review->reviewer?->name,
                    'notes' => $review->notes,
                    'decided_at' => $review->decided_at?->toDateString(),
                ]),
            ]),
            'stages' => ContentReview::STAGES,
            'can' => [
                'linguistic' => $request->user()->can('content.review.linguistic'),
                'islamic' => $request->user()->can('content.review.islamic'),
                'educational' => $request->user()->can('content.review.educational'),
                'publish' => $request->user()->can('course.publish'),
            ],
        ]);
    }

    public function decide(Request $request, ContentReview $review): RedirectResponse
    {
        abort_unless($request->user()->can('content.review.'.$review->stage), 403);

        $data = $request->validate([
            'decision' => ['required', Rule::in(['approved', 'changes_requested', 'rejected'])],
            'notes' => ['nullable', 'string', 'max:4000'],
        ]);

        $review->update([
            'decision' => $data['decision'],
            'notes' => $data['notes'] ?? null,
            'reviewer_id' => $request->user()->id,
            'decided_at' => now(),
        ]);

        $lesson = $review->reviewable;

        if ($lesson instanceof Lesson) {
            if ($data['decision'] === 'changes_requested' || $data['decision'] === 'rejected') {
                $lesson->update(['status' => 'draft']);
            } else {
                $allApproved = $lesson->reviews()
                    ->where('decision', 'approved')
                    ->pluck('stage')
                    ->unique()
                    ->count() === count(ContentReview::STAGES);

                if ($allApproved) {
                    $lesson->update(['status' => 'approved']);
                }
            }
        }

        if ($lesson instanceof Course) {
            $lesson->update(['status' => $data['decision'] === 'approved' ? 'approved' : 'draft']);
        }

        Audit::log('content.review.decided', $review, [], [
            'stage' => $review->stage,
            'decision' => $review->decision,
        ]);

        return back()->with('success', __('Review decision saved.'));
    }
}
