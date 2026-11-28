<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\CourseProgress;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Order;
use App\Models\Payment;
use App\Models\QuizAttempt;
use App\Models\Refund;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminReportController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless($request->user()->isAdmin(), 403);

        $days = (int) $request->query('days', 30);
        $days = max(7, min(365, $days));
        $from = Carbon::now()->subDays($days)->startOfDay();

        $revenueByDay = Payment::query()
            ->where('status', 'paid')
            ->where('paid_at', '>=', $from)
            ->select(DB::raw('DATE(paid_at) as day'), DB::raw('SUM(amount) as total'))
            ->groupBy('day')
            ->orderBy('day')
            ->get()
            ->map(fn ($row) => ['day' => $row->day, 'total' => (float) $row->total]);

        $signupsByDay = User::query()
            ->role('parent')
            ->where('created_at', '>=', $from)
            ->select(DB::raw('DATE(created_at) as day'), DB::raw('COUNT(*) as total'))
            ->groupBy('day')
            ->orderBy('day')
            ->get()
            ->map(fn ($row) => ['day' => $row->day, 'total' => (int) $row->total]);

        $courseCompletion = CourseProgress::query()
            ->select('course_id', DB::raw('COUNT(*) as started'), DB::raw('SUM(CASE WHEN completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed'))
            ->groupBy('course_id')
            ->with('course.translations')
            ->get()
            ->map(fn (CourseProgress $row) => [
                'course' => $row->course?->translation('en')?->title,
                'started' => (int) $row->started,
                'completed' => (int) $row->completed,
                'rate' => $row->started > 0 ? (int) round($row->completed / $row->started * 100) : 0,
            ]);

        $quizStats = QuizAttempt::query()
            ->where('status', 'graded')
            ->select(DB::raw('COUNT(*) as attempts'), DB::raw('SUM(CASE WHEN passed = 1 THEN 1 ELSE 0 END) as passed'), DB::raw('AVG(score) as avg_score'))
            ->first();

        return Inertia::render('admin/reports/index', [
            'range' => ['days' => $days, 'from' => $from->toDateString()],
            'revenueByDay' => $revenueByDay,
            'signupsByDay' => $signupsByDay,
            'courseCompletion' => $courseCompletion,
            'quiz' => [
                'attempts' => (int) ($quizStats->attempts ?? 0),
                'passed' => (int) ($quizStats->passed ?? 0),
                'pass_rate' => ($quizStats->attempts ?? 0) > 0 ? (int) round($quizStats->passed / $quizStats->attempts * 100) : 0,
                'avg_score' => round((float) ($quizStats->avg_score ?? 0), 1),
            ],
            'totals' => [
                'revenue' => (float) Payment::query()->where('status', 'paid')->sum('amount'),
                'refunded' => (float) Refund::query()->where('status', 'succeeded')->sum('amount'),
                'orders' => Order::query()->count(),
                'parents' => User::query()->role('parent')->count(),
                'children' => ChildProfile::query()->count(),
                'enrollments' => Enrollment::query()->active()->count(),
                'courses' => Course::query()->published()->count(),
                'lessons' => Lesson::query()->where('status', 'published')->count(),
            ],
        ]);
    }
}
