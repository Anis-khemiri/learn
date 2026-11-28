<?php

namespace Tests\Feature\Platform;

use App\Domain\Identity\ChildSession;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\Quiz;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Page;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class ChildShellTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_child_dashboard_renders_with_available_quizzes(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);
        $course = $this->publishCourse($this->makeCourse());
        $lesson = $this->publishLesson($this->makeLesson($course));

        Enrollment::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'status' => 'active',
            'granted_at' => now(),
        ]);

        Quiz::create([
            'quizable_type' => Lesson::class,
            'quizable_id' => $lesson->id,
            'passing_score' => 70,
            'max_attempts' => 3,
            'status' => 'published',
        ]);

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id])
            ->get('/learn')
            ->assertOk()
            ->assertInertia(fn (Page $page) => $page
                ->component('child/dashboard')
                ->has('quizzes', 1)
                ->has('courses', 1));
    }

    public function test_child_shell_forces_arabic_and_rtl(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $this->actingAs($parent)
            ->withSession([ChildSession::KEY => $child->id, 'locale' => 'en'])
            ->get('/learn')
            ->assertOk()
            ->assertInertia(fn (Page $page) => $page
                ->where('locale', 'ar')
                ->where('direction', 'rtl'));
    }
}
