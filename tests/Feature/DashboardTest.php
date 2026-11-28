<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_parents_are_redirected_to_the_parent_dashboard()
    {
        \Spatie\Permission\Models\Role::findOrCreate('parent', 'web');

        $user = User::factory()->create();
        $user->assignRole('parent');
        $this->actingAs($user);

        $response = $this->get(route('dashboard'));
        $response->assertRedirect(route('parent.dashboard'));
    }
}
