<?php

namespace App\Policies;

use App\Models\ChildProfile;
use App\Models\User;

class ChildProfilePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, ChildProfile $child): bool
    {
        return $user->isAdmin() || $child->parent_user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->isParent() || $user->isAdmin();
    }

    public function update(User $user, ChildProfile $child): bool
    {
        return $user->isAdmin() || $child->parent_user_id === $user->id;
    }

    public function delete(User $user, ChildProfile $child): bool
    {
        return $user->isAdmin() || $child->parent_user_id === $user->id;
    }
}
