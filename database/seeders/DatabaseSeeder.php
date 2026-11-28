<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            AgeGroupSeeder::class,
            CategorySeeder::class,
            CourseSeeder::class,
            ProductSeeder::class,
            BadgeSeeder::class,
            MarketingSeeder::class,
            AdminUserSeeder::class,
        ]);
    }
}
