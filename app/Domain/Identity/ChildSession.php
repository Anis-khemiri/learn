<?php

namespace App\Domain\Identity;

use App\Models\ChildProfile;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

/**
 * Parent-gated "kid mode".
 *
 * Children never authenticate. A parent selects a child, and the active child is
 * bound to the parent's authenticated session. Every child-scoped query is still
 * re-verified against the parent's ownership server-side.
 */
final class ChildSession
{
    public const KEY = 'lma.active_child_id';

    public const GATE_KEY = 'lma.parental_gate_passed_at';

    public function id(): ?int
    {
        $id = session(self::KEY);

        return $id ? (int) $id : null;
    }

    public function child(): ?ChildProfile
    {
        $user = auth()->user();

        if (! $user || ! $this->id()) {
            return null;
        }

        return ChildProfile::query()
            ->where('parent_user_id', $user->id)
            ->where('status', 'active')
            ->find($this->id());
    }

    public function activate(User $parent, ChildProfile $child): void
    {
        if ($child->parent_user_id !== $parent->id) {
            throw new AccessDeniedHttpException('Child does not belong to this parent.');
        }

        session()->put(self::KEY, $child->id);
        session()->forget(self::GATE_KEY);
    }

    public function forget(): void
    {
        session()->forget([self::KEY, self::GATE_KEY]);
    }

    /**
     * The parental gate protects leaving kid mode and destructive actions.
     */
    public function passGate(string $password): bool
    {
        $user = auth()->user();

        if (! $user) {
            return false;
        }

        if (! \Illuminate\Support\Facades\Hash::check($password, $user->password)) {
            return false;
        }

        session()->put(self::GATE_KEY, now()->timestamp);

        return true;
    }

    public function gatePassed(int $ttlSeconds = 900): bool
    {
        $at = session(self::GATE_KEY);

        return $at !== null && (now()->timestamp - (int) $at) < $ttlSeconds;
    }
}
