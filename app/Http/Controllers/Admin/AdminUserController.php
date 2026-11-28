<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminUserController extends Controller
{
    public function parents(Request $request): Response
    {
        abort_unless($request->user()->isStaff(), 403);

        $query = User::query()->role('parent')->withCount('children')->latest();

        if ($search = trim((string) $request->query('q'))) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }

        return Inertia::render('admin/parents/index', [
            'parents' => $query->paginate(20)->withQueryString()->through(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'locale' => $user->locale,
                'children_count' => $user->children_count,
                'email_verified' => $user->email_verified_at !== null,
                'joined' => $user->created_at?->toDateString(),
                'last_login_at' => $user->last_login_at?->diffForHumans(),
            ]),
            'filters' => ['q' => $request->query('q')],
        ]);
    }

    public function children(Request $request): Response
    {
        abort_unless($request->user()->isStaff(), 403);

        $query = ChildProfile::query()
            ->with(['parent:id,name,email', 'ageGroup'])
            ->withCount(['enrollments' => fn ($q) => $q->active()])
            ->latest();

        if ($search = trim((string) $request->query('q'))) {
            $query->where('display_name', 'like', "%{$search}%");
        }

        return Inertia::render('admin/children/index', [
            'children' => $query->paginate(20)->withQueryString()->through(fn (ChildProfile $child) => [
                'id' => $child->id,
                'display_name' => $child->display_name,
                'parent' => $child->parent?->name,
                'parent_email' => $child->parent?->email,
                'age' => $child->age(),
                'age_group' => $child->ageGroup?->name_en,
                'courses_count' => $child->enrollments_count,
                'status' => $child->status,
                'last_active_at' => $child->last_active_at?->diffForHumans(),
            ]),
            'filters' => ['q' => $request->query('q')],
        ]);
    }
}
