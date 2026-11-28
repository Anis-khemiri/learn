<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

final class Audit
{
    public static function log(string $action, ?Model $subject = null, array $before = [], array $after = []): void
    {
        $user = Auth::user();

        AuditLog::create([
            'actor_id' => $user?->id,
            'actor_role' => $user?->getRoleNames()->first(),
            'action' => $action,
            'subject_type' => $subject ? $subject::class : null,
            'subject_id' => $subject?->getKey(),
            'before' => $before ?: null,
            'after' => $after ?: null,
            'ip_hash' => Request::ip() ? hash('sha256', (string) Request::ip().config('app.key')) : null,
            'user_agent' => mb_substr((string) Request::userAgent(), 0, 255),
            'created_at' => now(),
        ]);
    }
}
