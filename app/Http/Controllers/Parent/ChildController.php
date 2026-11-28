<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\AgeGroup;
use App\Models\ChildProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ChildController extends Controller
{
    public function index(Request $request): Response
    {
        $this->authorize('viewAny', ChildProfile::class);

        $children = $request->user()->children()
            ->with('ageGroup')
            ->withCount(['enrollments' => fn ($q) => $q->active()])
            ->orderBy('created_at')
            ->get();

        return Inertia::render('parent/children/index', [
            'children' => $children->map(fn (ChildProfile $child) => $this->payload($child)),
            'canAdd' => true,
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', ChildProfile::class);

        return Inertia::render('parent/children/form', [
            'child' => null,
            'ageGroups' => $this->ageGroups(),
            'avatars' => $this->avatars(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $this->authorize('create', ChildProfile::class);

        $data = $this->validated($request);
        $data['parent_user_id'] = $request->user()->id;

        $child = ChildProfile::create($data);

        return redirect()
            ->route('parent.children.index')
            ->with('success', __(':name was added.', ['name' => $child->display_name]));
    }

    public function edit(Request $request, ChildProfile $child): Response
    {
        $this->authorize('update', $child);

        return Inertia::render('parent/children/form', [
            'child' => $this->payload($child->load('ageGroup')),
            'ageGroups' => $this->ageGroups(),
            'avatars' => $this->avatars(),
        ]);
    }

    public function update(Request $request, ChildProfile $child): RedirectResponse
    {
        $this->authorize('update', $child);

        $child->update($this->validated($request));

        return redirect()
            ->route('parent.children.index')
            ->with('success', __('Child profile updated.'));
    }

    public function destroy(Request $request, ChildProfile $child): RedirectResponse
    {
        $this->authorize('delete', $child);

        $child->update(['status' => 'archived']);
        $child->delete();

        return redirect()
            ->route('parent.children.index')
            ->with('success', __('Child profile removed.'));
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'display_name' => ['required', 'string', 'min:1', 'max:40'],
            'birth_year' => ['nullable', 'integer', 'min:'.(now()->year - 18), 'max:'.now()->year],
            'age_group_id' => ['nullable', 'integer', Rule::exists('age_groups', 'id')],
            'avatar_key' => ['required', 'string', 'max:30'],
            'locale' => ['required', Rule::in(['ar', 'en', 'fr'])],
            'status' => ['nullable', Rule::in(['active', 'paused', 'archived'])],
        ]);
    }

    private function payload(ChildProfile $child): array
    {
        return [
            'id' => $child->id,
            'public_id' => $child->public_id,
            'display_name' => $child->display_name,
            'birth_year' => $child->birth_year,
            'age' => $child->age(),
            'age_group_id' => $child->age_group_id,
            'age_group' => $child->ageGroup?->name(app()->getLocale()),
            'avatar_key' => $child->avatar_key,
            'locale' => $child->locale,
            'status' => $child->status,
            'courses_count' => $child->enrollments_count ?? 0,
            'last_active_at' => $child->last_active_at?->diffForHumans(),
        ];
    }

    private function ageGroups()
    {
        return AgeGroup::query()->where('is_active', true)->orderBy('sort_order')->get()
            ->map(fn (AgeGroup $group) => [
                'id' => $group->id,
                'name' => $group->name(app()->getLocale()),
                'name_ar' => $group->name_ar,
                'min_age' => $group->min_age,
                'max_age' => $group->max_age,
            ]);
    }

    private function avatars(): array
    {
        return [
            ['key' => 'adam', 'label' => 'Adam', 'color' => 'sky'],
            ['key' => 'maryam', 'label' => 'Maryam', 'color' => 'rose'],
            ['key' => 'teacher', 'label' => 'Teacher', 'color' => 'green'],
            ['key' => 'cat', 'label' => 'Cat', 'color' => 'amber'],
            ['key' => 'star', 'label' => 'Star', 'color' => 'indigo'],
        ];
    }
}
