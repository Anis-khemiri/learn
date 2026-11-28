<?php

namespace App\Http\Controllers\Parent;

use App\Domain\Learning\EnrollmentService;
use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CourseAssignmentController extends Controller
{
    public function __construct(private readonly EnrollmentService $enrollments) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $locale = app()->getLocale();

        $children = $user->children()
            ->where('status', 'active')
            ->with('ageGroup')
            ->get();

        $enrollments = Enrollment::query()
            ->whereIn('child_id', $children->pluck('id'))
            ->with(['course.translations', 'child'])
            ->active()
            ->latest('granted_at')
            ->get()
            ->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->id,
                'child_id' => $enrollment->child_id,
                'child_name' => $enrollment->child?->display_name,
                'course_title' => $enrollment->course?->translation($locale)?->title,
                'course_slug' => $enrollment->course?->slug,
                'granted_at' => $enrollment->granted_at?->toDateString(),
                'expires_at' => $enrollment->expires_at?->toDateString(),
                'source' => $enrollment->source,
            ]);

        return Inertia::render('parent/courses/index', [
            'children' => $children->map(fn (ChildProfile $child) => [
                'id' => $child->id,
                'display_name' => $child->display_name,
                'avatar_key' => $child->avatar_key,
            ]),
            'enrollments' => $enrollments,
            'purchasedCourses' => $this->enrollments->coursesAvailableForAssignment($user)
                ->map(fn (Course $course) => [
                    'id' => $course->id,
                    'title' => $course->translation($locale)?->title,
                    'title_ar' => $course->arabic()?->title,
                ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'child_id' => ['required', 'integer'],
            'course_id' => ['required', 'integer'],
        ]);

        $child = ChildProfile::findOrFail($data['child_id']);
        $course = Course::findOrFail($data['course_id']);

        $this->authorize('update', $child);

        if (! $this->enrollments->userHasPurchasedCourse($request->user(), $course)) {
            abort(403, 'This course has not been purchased.');
        }

        $this->enrollments->assign($request->user(), $child, $course, source: 'purchase');

        return back()->with('success', __('Course assigned to :name.', ['name' => $child->display_name]));
    }

    public function destroy(Request $request, Enrollment $enrollment): RedirectResponse
    {
        $this->authorize('delete', $enrollment);

        $this->enrollments->revoke($request->user(), $enrollment);

        return back()->with('success', __('Access revoked.'));
    }
}
