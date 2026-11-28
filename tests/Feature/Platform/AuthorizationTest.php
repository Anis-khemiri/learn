<?php

namespace Tests\Feature\Platform;

use App\Domain\Identity\ChildSession;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_parent_cannot_view_another_parents_child(): void
    {
        $owner = $this->makeParent();
        $intruder = $this->makeParent();
        $child = $this->makeChild($owner);

        $response = $this->actingAs($intruder)->get(route('parent.children.edit', $child));

        $response->assertForbidden();
    }

    public function test_parent_cannot_open_the_admin_area(): void
    {
        $parent = $this->makeParent();

        $this->actingAs($parent)->get(route('admin.dashboard'))->assertForbidden();
    }

    public function test_child_routes_require_a_selected_child(): void
    {
        $parent = $this->makeParent();

        $this->actingAs($parent)
            ->get(route('learn.dashboard'))
            ->assertRedirect(route('parent.children.index'));
    }

    public function test_parent_can_enter_kid_mode_for_their_own_child(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $this->actingAs($parent)
            ->post(route('parent.children.enter', $child))
            ->assertRedirect(route('learn.dashboard'));

        $this->assertSame($child->id, session(ChildSession::KEY));
    }

    public function test_parent_cannot_enter_kid_mode_for_a_child_they_do_not_own(): void
    {
        $owner = $this->makeParent();
        $intruder = $this->makeParent();
        $child = $this->makeChild($owner);

        $this->actingAs($intruder)
            ->post(route('parent.children.enter', $child))
            ->assertForbidden();

        $this->assertNull(session(ChildSession::KEY));
    }

    public function test_leaving_kid_mode_requires_the_parent_password(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent);

        $this->actingAs($parent)->post(route('parent.children.enter', $child));

        $this->actingAs($parent)
            ->post(route('parent.kid-mode.exit'), ['password' => 'wrong-password'])
            ->assertSessionHasErrors('password');

        $this->assertSame($child->id, session(ChildSession::KEY));

        $this->actingAs($parent)
            ->post(route('parent.kid-mode.exit'), ['password' => 'password'])
            ->assertRedirect(route('parent.dashboard'));

        $this->assertNull(session(ChildSession::KEY));
    }

    public function test_child_scoped_queries_are_reverified_against_the_parent(): void
    {
        $owner = $this->makeParent();
        $intruder = $this->makeParent();
        $child = $this->makeChild($owner);

        $course = $this->publishCourse($this->makeCourse());
        Enrollment::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'granted_at' => now(),
            'source' => 'purchase',
        ]);

        // The intruder forges the session key with the owner's child id.
        $this->actingAs($intruder)->withSession([ChildSession::KEY => $child->id]);

        $this->get(route('learn.dashboard'))->assertRedirect(route('parent.children.index'));
    }
}
