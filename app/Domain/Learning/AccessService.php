<?php

namespace App\Domain\Learning;

use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

final class AccessService
{
    public function enrollment(ChildProfile $child, Course $course): ?Enrollment
    {
        return Enrollment::query()
            ->where('child_id', $child->id)
            ->where('course_id', $course->id)
            ->active()
            ->first();
    }

    public function isEnrolled(ChildProfile $child, Course $course): bool
    {
        return $this->enrollment($child, $course) !== null;
    }

    public function canAccessCourse(ChildProfile $child, Course $course): bool
    {
        return $course->isPublished() && $this->isEnrolled($child, $course);
    }

    public function canAccessLesson(ChildProfile $child, Lesson $lesson): bool
    {
        if (! $lesson->isPublished()) {
            return false;
        }

        if ($lesson->is_preview) {
            return true;
        }

        $course = $lesson->course;

        return $course !== null && $this->canAccessCourse($child, $course);
    }

    public function ensureLessonAccess(ChildProfile $child, Lesson $lesson): void
    {
        if (! $this->canAccessLesson($child, $lesson)) {
            throw new AccessDeniedHttpException('You do not have access to this lesson.');
        }
    }

    public function enrolledCourses(ChildProfile $child)
    {
        return Course::query()
            ->whereIn('id', Enrollment::query()
                ->where('child_id', $child->id)
                ->active()
                ->select('course_id'))
            ->published()
            ->with(['translations', 'ageGroup', 'category.translations'])
            ->orderBy('sort_order')
            ->get();
    }

    public function canAccessQuiz(ChildProfile $child, \App\Models\Quiz $quiz): bool
    {
        $quizable = $quiz->quizable;

        return match (true) {
            $quizable instanceof Lesson => $this->canAccessLesson($child, $quizable),
            $quizable instanceof Course => $this->canAccessCourse($child, $quizable),
            default => false,
        };
    }

    public function courseForQuiz(\App\Models\Quiz $quiz): ?Course
    {
        $quizable = $quiz->quizable;

        return match (true) {
            $quizable instanceof Lesson => $quizable->course,
            $quizable instanceof Course => $quizable,
            default => null,
        };
    }
}
