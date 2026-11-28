<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * Permissions are deliberately granular so that the review workflow can be
     * split between linguistic, Islamic and educational specialists.
     */
    public const PERMISSIONS = [
        'course.create',
        'course.update',
        'course.delete',
        'course.publish',
        'content.review.linguistic',
        'content.review.islamic',
        'content.review.educational',
        'order.update',
        'order.refund',
        'settings.update',
        'user.manage',
    ];

    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::PERMISSIONS as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        $superAdmin = Role::findOrCreate('super_admin', 'web');
        $admin = Role::findOrCreate('admin', 'web');
        $instructor = Role::findOrCreate('instructor', 'web');
        Role::findOrCreate('parent', 'web');

        $superAdmin->syncPermissions(self::PERMISSIONS);

        $admin->syncPermissions([
            'course.create', 'course.update', 'course.delete', 'course.publish',
            'content.review.linguistic', 'content.review.islamic', 'content.review.educational',
            'order.update', 'order.refund', 'settings.update', 'user.manage',
        ]);

        $instructor->syncPermissions([
            'course.create', 'course.update', 'content.review.educational',
        ]);

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}
