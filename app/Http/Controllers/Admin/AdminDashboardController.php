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
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(): Response
    {
        $paidOrders = Order::query()->whereIn('status', ['paid', 'partially_refunded']);

        $revenue = (float) Payment::query()->where('status', 'paid')->sum('amount');
        $refunded = (float) \App\Models\Refund::query()->where('status', 'succeeded')->sum('amount');

        $recentOrders = Order::query()
            ->with('user:id,name,email')
            ->latest()
            ->limit(8)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'number' => $order->number,
                'customer' => $order->user?->name,
                'status' => $order->status,
                'total' => (float) $order->total,
                'currency' => $order->currency,
                'placed_at' => $order->placed_at?->toDateString(),
            ]);

        $recentParents = User::query()
            ->role('parent')
            ->latest()
            ->limit(6)
            ->get(['id', 'name', 'email', 'created_at'])
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'joined' => $user->created_at?->toDateString(),
            ]);

        $topCourses = Enrollment::query()
            ->select('course_id', DB::raw('count(*) as total'))
            ->active()
            ->groupBy('course_id')
            ->orderByDesc('total')
            ->limit(5)
            ->with('course.translations')
            ->get()
            ->map(fn (Enrollment $row) => [
                'title' => $row->course?->translation('en')?->title,
                'enrollments' => (int) $row->total,
            ]);

        $completion = CourseProgress::query()->whereNotNull('completed_at')->count();
        $started = CourseProgress::query()->count();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'revenue' => $revenue,
                'refunded' => $refunded,
                'orders_total' => Order::query()->count(),
                'orders_paid' => $paidOrders->count(),
                'parents' => User::query()->role('parent')->count(),
                'children' => ChildProfile::query()->whereNull('deleted_at')->count(),
                'courses_published' => Course::query()->published()->count(),
                'courses_draft' => Course::query()->where('status', '!=', 'published')->count(),
                'lessons_published' => Lesson::query()->where('status', 'published')->count(),
                'enrollments' => Enrollment::query()->active()->count(),
                'completion_rate' => $started > 0 ? (int) round($completion / $started * 100) : 0,
            ],
            'recentOrders' => $recentOrders,
            'recentParents' => $recentParents,
            'topCourses' => $topCourses,
            'reviewQueue' => Lesson::query()->where('status', 'in_review')->count(),
        ]);
    }
}
