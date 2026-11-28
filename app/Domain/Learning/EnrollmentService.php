<?php

namespace App\Domain\Learning;

use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\ValidationException;

final class EnrollmentService
{
    /**
     * Assign a purchased course to a child after checkout (or grant access).
     */
    public function assign(User $parent, ChildProfile $child, Course $course, ?Order $order = null, string $source = 'grant'): Enrollment
    {
        if ($child->parent_user_id !== $parent->id) {
            throw new AccessDeniedHttpException('Child does not belong to this parent.');
        }

        if ($order && $order->user_id !== $parent->id) {
            throw new AccessDeniedHttpException('Order does not belong to this parent.');
        }

        if ($order && ! $order->isPaid()) {
            throw ValidationException::withMessages(['order' => __('This order is not paid.')]);
        }

        return DB::transaction(function () use ($child, $course, $order, $source) {
            $enrollment = Enrollment::firstOrNew([
                'child_id' => $child->id,
                'course_id' => $course->id,
            ]);

            $enrollment->fill([
                'order_id' => $order?->id ?? $enrollment->order_id,
                'source' => $source,
                'granted_at' => $enrollment->granted_at ?? now(),
                'revoked_at' => null,
            ])->save();

            return $enrollment;
        });
    }

    public function revoke(User $parent, Enrollment $enrollment): void
    {
        if ($enrollment->child->parent_user_id !== $parent->id) {
            throw new AccessDeniedHttpException('Enrollment does not belong to this parent.');
        }

        $enrollment->update(['revoked_at' => now()]);
    }

    public function coursesAvailableForAssignment(User $parent)
    {
        return Course::query()
            ->published()
            ->whereIn('id', \App\Models\OrderItem::query()
                ->whereIn('order_id', Order::query()->where('user_id', $parent->id)->where('status', 'paid')->select('id'))
                ->whereNotNull('course_id')
                ->select('course_id'))
            ->with('translations')
            ->get();
    }

    /**
     * Verify a parent has a paid order that includes the course (directly or in a bundle).
     */
    public function userHasPurchasedCourse(User $parent, Course $course): bool
    {
        $paidOrderIds = Order::query()
            ->where('user_id', $parent->id)
            ->whereIn('status', ['paid', 'partially_refunded'])
            ->select('id');

        return \App\Models\OrderItem::query()
            ->whereIn('order_id', $paidOrderIds)
            ->get()
            ->contains(function ($item) use ($course) {
                if ((int) $item->course_id === $course->id) {
                    return true;
                }

                return in_array($course->id, $item->metadata['bundle_course_ids'] ?? [], true);
            });
    }
}
