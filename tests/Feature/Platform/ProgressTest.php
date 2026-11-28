<?php

namespace Tests\Feature\Platform;

use App\Domain\Learning\ProgressService;
use App\Models\CourseProgress;
use App\Models\LessonProgress;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class ProgressTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_positions_are_clamped_to_the_lesson_duration(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);
        $course = $this->makeCourse(['certificate_enabled' => false]);
        $lesson = $this->makeLesson($course, ['duration_seconds' => 300]);

        $progress = app(ProgressService::class)->recordPosition($child, $lesson, 9999);

        $this->assertSame(300, $progress->last_position_seconds);
        $this->assertSame('completed', $progress->status);
    }

    public function test_a_lesson_is_not_completed_below_the_threshold(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);
        $course = $this->makeCourse(['certificate_enabled' => false, 'completion_threshold' => 90]);
        $lesson = $this->makeLesson($course, ['duration_seconds' => 300]);

        app(ProgressService::class)->recordPosition($child, $lesson, 100, 100);

        $progress = LessonProgress::where('child_id', $child->id)->where('lesson_id', $lesson->id)->first();

        $this->assertSame('in_progress', $progress->status);
    }

    public function test_a_lesson_is_completed_at_the_threshold(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);
        $course = $this->publishCourse($this->makeCourse(['certificate_enabled' => false, 'completion_threshold' => 90]));
        $lesson = $this->publishLesson($this->makeLesson($course, ['duration_seconds' => 300]));

        app(ProgressService::class)->recordPosition($child, $lesson, 280, 280);

        $progress = LessonProgress::where('child_id', $child->id)->where('lesson_id', $lesson->id)->first();

        $this->assertSame('completed', $progress->status);
        $this->assertNotNull($progress->completed_at);

        $courseProgress = CourseProgress::where('child_id', $child->id)->where('course_id', $course->id)->first();
        $this->assertSame(100, $courseProgress->percent);
    }

    public function test_the_client_cannot_set_the_completed_status_directly(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);
        $course = $this->publishCourse($this->makeCourse(['certificate_enabled' => false]));
        $lesson = $this->publishLesson($this->makeLesson($course, ['duration_seconds' => 300]));

        \App\Models\Enrollment::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'granted_at' => now(),
            'source' => 'purchase',
        ]);

        $this->actingAs($parent)
            ->withSession([\App\Domain\Identity\ChildSession::KEY => $child->id])
            ->postJson(route('learn.lessons.progress', $lesson), [
                'position' => 10,
                'watched' => 10,
                'status' => 'completed',
                'completed' => true,
            ])
            ->assertOk()
            ->assertJson(['lesson_completed' => false]);
    }

    public function test_progress_is_scoped_to_the_child(): void
    {
        $parent = $this->makeParent();
        $one = $this->makeChild($parent, ['display_name' => 'Yusuf']);
        $two = $this->makeChild($parent, ['display_name' => 'Maryam']);

        $course = $this->makeCourse(['certificate_enabled' => false]);
        $lesson = $this->makeLesson($course, ['duration_seconds' => 300]);

        app(ProgressService::class)->recordPosition($one, $lesson, 300, 300);

        $this->assertSame(0, LessonProgress::where('child_id', $two->id)->count());
    }
}
