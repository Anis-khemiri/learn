<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;

class CoursePolicy
{
    public function viewAny(?User $user): bool
    {
        return true;
    }

    public function view(?User $user, Course $course): bool
    {
        if ($course->isPublished()) {
            return true;
        }

        return $user !== null && ($user->isAdmin() || $user->id === $course->created_by || $user->id === $course->instructor_id);
    }

    public function create(User $user): bool
    {
        return $user->isStaff() && $user->can('course.create');
    }

    public function update(User $user, Course $course): bool
    {
        if ($user->isAdmin()) {
            return $user->can('course.update');
        }

        return $user->isInstructor()
            && $user->can('course.update')
            && ($course->instructor_id === $user->id || $course->created_by === $user->id);
    }

    public function delete(User $user, Course $course): bool
    {
        return $user->isAdmin() && $user->can('course.delete');
    }

    public function publish(User $user, Course $course): bool
    {
        return $user->isStaff() && $user->can('course.publish');
    }

    public function review(User $user, Course $course, string $stage = 'educational'): bool
    {
        return $user->isStaff() && $user->can('content.review.'.$stage);
    }
}
