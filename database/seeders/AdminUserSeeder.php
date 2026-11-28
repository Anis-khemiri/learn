<?php

namespace Database\Seeders;

use App\Models\AgeGroup;
use App\Models\ChildProfile;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('LMA_ADMIN_EMAIL', 'admin@littlemuslimacademy.test');
        $password = env('LMA_ADMIN_PASSWORD', 'ChangeMe!2026');

        $admin = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'Platform Owner',
                'password' => Hash::make($password),
                'locale' => 'en',
                'email_verified_at' => now(),
            ],
        );

        Role::findOrCreate('super_admin', 'web');
        $admin->syncRoles(['super_admin']);

        $this->command?->warn("Super admin: {$email} — change the password immediately after first login.");

        if (app()->isProduction()) {
            return;
        }

        $parent = User::updateOrCreate(
            ['email' => 'parent@example.com'],
            [
                'name' => 'Demo Parent',
                'password' => Hash::make('password'),
                'locale' => 'en',
                'email_verified_at' => now(),
            ],
        );

        Role::findOrCreate('parent', 'web');
        $parent->syncRoles(['parent']);

        $parent->parentProfile()->updateOrCreate(
            ['user_id' => $parent->id],
            ['country_code' => 'FR', 'consent_version' => 'v1', 'consented_at' => now()],
        );

        $ageGroup = AgeGroup::where('code', 'young-learners')->first();

        ChildProfile::updateOrCreate(
            ['parent_user_id' => $parent->id, 'display_name' => 'Yusuf'],
            [
                'age_group_id' => $ageGroup?->id,
                'birth_year' => now()->year - 7,
                'avatar_key' => 'adam',
                'locale' => 'ar',
                'status' => 'active',
            ],
        );
    }
}
