<?php

namespace Tests\Feature\Platform;

use App\Models\Certificate;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class PrivacyTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    public function test_child_profiles_have_no_login_or_contact_columns(): void
    {
        $this->assertFalse(Schema::hasColumn('child_profiles', 'email'));
        $this->assertFalse(Schema::hasColumn('child_profiles', 'password'));
        $this->assertFalse(Schema::hasColumn('child_profiles', 'phone'));
    }

    public function test_certificate_verification_masks_the_childs_full_name(): void
    {
        $parent = $this->makeParent();
        $child = $this->makeChild($parent, ['display_name' => 'Yusuf ibn Adam']);
        $course = $this->publishCourse($this->makeCourse());

        $certificate = Certificate::create([
            'child_id' => $child->id,
            'course_id' => $course->id,
            'child_display_name' => 'Yusuf ibn Adam',
            'course_title_ar' => 'الْإِسْلَامُ الْأَوَّلُ',
            'issued_at' => now(),
        ]);

        $response = $this->get(route('certificates.verify', $certificate->verification_code));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('public/certificates/verify')
            ->where('found', true)
            ->where('certificate.child_name', 'Yusuf')
        );

        $response->assertDontSee('ibn Adam', false);
    }

    public function test_contact_messages_store_only_a_hash_of_the_ip(): void
    {
        $this->post(route('contact.store'), [
            'name' => 'A Parent',
            'email' => 'parent@example.com',
            'subject' => 'Question',
            'message' => 'Hello',
        ])->assertRedirect();

        $message = ContactMessage::first();

        $this->assertNotNull($message);
        $this->assertNotSame('127.0.0.1', $message->ip_hash);
        $this->assertSame(64, strlen($message->ip_hash));
    }

    public function test_guests_cannot_reach_parent_or_child_areas(): void
    {
        $this->get(route('parent.dashboard'))->assertRedirect(route('login'));
        $this->get(route('learn.dashboard'))->assertRedirect(route('login'));
    }
}
