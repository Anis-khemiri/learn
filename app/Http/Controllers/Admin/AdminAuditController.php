<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminAuditController extends Controller
{
    public function __invoke(Request $request): Response
    {
        abort_unless($request->user()->isAdmin(), 403);

        $query = AuditLog::query()->with('actor:id,name')->latest('created_at');

        if ($action = $request->query('action')) {
            $query->where('action', 'like', "%{$action}%");
        }

        return Inertia::render('admin/audit/index', [
            'logs' => $query->paginate(50)->withQueryString()->through(fn (AuditLog $log) => [
                'id' => $log->id,
                'actor' => $log->actor?->name,
                'actor_role' => $log->actor_role,
                'action' => $log->action,
                'subject_type' => $log->subject_type ? class_basename($log->subject_type) : null,
                'subject_id' => $log->subject_id,
                'before' => $log->before,
                'after' => $log->after,
                'created_at' => $log->created_at?->toDateTimeString(),
            ]),
            'filters' => ['action' => $request->query('action')],
        ]);
    }
}
