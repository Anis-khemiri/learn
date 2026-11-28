<?php

namespace Tests\Feature\Platform;

use App\Domain\Catalog\PublishGuard;
use App\Models\ContentReview;
use App\Models\Lesson;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class PublishGuardTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_a_course_without_lessons_cannot_be_published(): void
    {
        $course = $this->makeCourse();

        $blockers = app(PublishGuard::class)->blockers($course);

        $this->assertNotEmpty($blockers);
        $this->assertFalse(app(PublishGuard::class)->canPublish($course));
    }

    public function test_missing_reviews_block_publication(): void
    {
        config(['lma.min_tashkeel_coverage' => 0]);

        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);

        $lesson->video()->create([
            'provider' => 'youtube',
            'provider_video_id' => 'abc123',
            'status' => 'ready',
            'duration_seconds' => 300,
        ]);

        $blockers = app(PublishGuard::class)->blockers($course);

        $this->assertTrue(collect($blockers)->contains(fn (string $line) => str_contains($line, 'review')));
    }

    public function test_all_three_reviews_and_a_ready_video_allow_publication(): void
    {
        config(['lma.min_tashkeel_coverage' => 0]);

        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);

        $lesson->video()->create([
            'provider' => 'youtube',
            'provider_video_id' => 'abc123',
            'status' => 'ready',
            'duration_seconds' => 300,
        ]);

        foreach (ContentReview::STAGES as $stage) {
            $lesson->reviews()->create([
                'stage' => $stage,
                'decision' => 'approved',
                'decided_at' => now(),
            ]);
        }

        $guard = app(PublishGuard::class);

        $this->assertSame([], $guard->blockers($course->fresh()));

        $guard->publish($course->fresh());

        $this->assertSame('published', $course->fresh()->status);
        $this->assertSame('published', $lesson->fresh()->status);
    }

    public function test_insufficient_tashkeel_blocks_publication(): void
    {
        config(['lma.min_tashkeel_coverage' => 90]);

        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);

        $lesson->translations()->where('locale', 'ar')->update([
            'script_ar' => 'بسم الله الرحمن الرحيم',
        ]);

        $lesson->video()->create([
            'provider' => 'youtube',
            'provider_video_id' => 'abc123',
            'status' => 'ready',
            'duration_seconds' => 300,
        ]);

        foreach (ContentReview::STAGES as $stage) {
            $lesson->reviews()->create(['stage' => $stage, 'decision' => 'approved', 'decided_at' => now()]);
        }

        $blockers = app(PublishGuard::class)->blockers($course->fresh());

        $this->assertTrue(collect($blockers)->contains(fn (string $line) => str_contains($line, 'tashkeel')));
    }

    public function test_publishing_is_refused_when_blockers_exist(): void
    {
        $course = $this->makeCourse();
        $this->makeLesson($course);

        $this->expectException(\DomainException::class);

        app(PublishGuard::class)->publish($course);
    }

    public function test_only_staff_can_publish_a_course_over_http(): void
    {
        $parent = $this->makeParent();
        $course = $this->makeCourse();

        $this->actingAs($parent)
            ->post(route('admin.courses.publish', $course))
            ->assertForbidden();

        $this->assertSame('draft', $course->fresh()->status);
    }

    public function test_an_admin_cannot_bypass_the_guard_over_http(): void
    {
        $admin = $this->makeAdmin();
        $course = $this->makeCourse();
        $this->makeLesson($course);

        $this->actingAs($admin)
            ->post(route('admin.courses.publish', $course))
            ->assertSessionHas('error');

        $this->assertSame('draft', $course->fresh()->status);
    }
}
