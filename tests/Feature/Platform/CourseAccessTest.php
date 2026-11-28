<?php

namespace Tests\Feature\Platform;

use App\Domain\Identity\ChildSession;
use App\Models\Enrollment;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class CourseAccessTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_draft_courses_are_hidden_from_the_public_catalogue(): void
    {
        $course = $this->makeCourse(['status' => 'draft']);

        $this->get(route('courses.show', $course))->assertNotFound();
        $this->get(route('courses.index'))->assertOk();
    }

    public function test_published_courses_are_visible_to_guests(): void
    {
        $course = $this->publishCourse($this->makeCourse());

        $this->get(route('courses.show', $course))->assertOk();
    }

    public function test_preview_lessons_are_open_to_a_selected_child_without_enrolment(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course, ['is_preview' => true]));

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get(route('learn.lessons.show', [$course, $lesson]))
            ->assertOk();
    }

    public function test_non_preview_lessons_require_an_active_enrolment(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course));

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get(route('learn.lessons.show', [$course, $lesson]))
            ->assertForbidden();
    }

    public function test_enrolled_children_can_open_published_lessons(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course));

        Enrollment::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'granted_at' => now(),
            'source' => 'purchase',
        ]);

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get(route('learn.lessons.show', [$course, $lesson]))
            ->assertOk();
    }

    public function test_revoked_enrolments_lose_access(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course));

        Enrollment::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'granted_at' => now(),
            'revoked_at' => now(),
            'source' => 'purchase',
        ]);

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get(route('learn.lessons.show', [$course, $lesson]))
            ->assertForbidden();
    }
}
