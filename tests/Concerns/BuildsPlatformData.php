<?php

namespace Tests\Concerns;

use App\Models\AgeGroup;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Section;
use App\Models\User;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

trait BuildsPlatformData
{
    protected function makeParent(array $attributes = []): User
    {
        Role::findOrCreate('parent', 'web');

        $parent = User::factory()->create($attributes);
        $parent->assignRole('parent');

        return $parent;
    }

    protected function makeAdmin(array $attributes = []): User
    {
        Role::findOrCreate('super_admin', 'web');

        $admin = User::factory()->create($attributes);
        $admin->assignRole('super_admin');

        return $admin;
    }

    protected function makeChild(User $parent, array $attributes = []): ChildProfile
    {
        return ChildProfile::create([
            'parent_user_id' => $parent->id,
            'display_name' => $attributes['display_name'] ?? 'Yusuf',
            'birth_year' => $attributes['birth_year'] ?? now()->year - 7,
            'avatar_key' => $attributes['avatar_key'] ?? 'adam',
            'locale' => $attributes['locale'] ?? 'ar',
            'status' => $attributes['status'] ?? 'active',
        ]);
    }

    protected function makeCourse(array $attributes = []): Course
    {
        return Course::create([
            'slug' => $attributes['slug'] ?? 'course-'.Str::lower(Str::random(6)),
            'status' => $attributes['status'] ?? 'draft',
            'is_featured' => $attributes['is_featured'] ?? false,
            'certificate_enabled' => $attributes['certificate_enabled'] ?? true,
            'completion_threshold' => $attributes['completion_threshold'] ?? 90,
            'estimated_minutes' => $attributes['estimated_minutes'] ?? 60,
            'published_at' => $attributes['published_at'] ?? null,
        ]);
    }

    protected function makeLesson(Course $course, array $attributes = []): Lesson
    {
        $section = $attributes['section'] ?? Section::create([
            'course_id' => $course->id,
            'sort_order' => 1,
            'status' => 'draft',
        ]);

        $lesson = Lesson::create([
            'course_id' => $course->id,
            'section_id' => $section->id,
            'sort_order' => $attributes['sort_order'] ?? 1,
            'duration_seconds' => $attributes['duration_seconds'] ?? 300,
            'is_preview' => $attributes['is_preview'] ?? false,
            'status' => $attributes['status'] ?? 'draft',
            'published_at' => $attributes['published_at'] ?? null,
        ]);

        $lesson->translations()->create([
            'locale' => 'ar',
            'title' => $attributes['title_ar'] ?? 'دَرْسٌ تَجْرِيبِيٌّ',
            'title_search' => 'درس تجريبي',
        ]);

        return $lesson;
    }

    protected function publishCourse(Course $course): Course
    {
        $course->update(['status' => 'published', 'published_at' => now()]);

        return $course->refresh();
    }

    protected function publishLesson(Lesson $lesson): Lesson
    {
        $lesson->update(['status' => 'published', 'published_at' => now()]);

        return $lesson->refresh();
    }
}
