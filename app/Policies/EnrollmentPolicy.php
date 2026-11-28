<?php

namespace App\Policies;

use App\Models\Enrollment;
use App\Models\User;

class EnrollmentPolicy
{
    public function view(User $user, Enrollment $enrollment): bool
    {
        return $user->isAdmin() || $enrollment->child?->parent_user_id === $user->id;
    }

    public function delete(User $user, Enrollment $enrollment): bool
    {
        return $user->isAdmin() || $enrollment->child?->parent_user_id === $user->id;
    }
}
