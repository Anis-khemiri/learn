<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ParentSettingsController extends Controller
{
    public function edit(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('parent/settings', [
            'profile' => [
                'name' => $user->name,
                'email' => $user->email,
                'locale' => $user->locale,
                'country_code' => $user->parentProfile?->country_code,
                'phone' => $user->parentProfile?->phone,
                'marketing_opt_in' => (bool) $user->parentProfile?->marketing_opt_in,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'locale' => ['required', Rule::in(config('lma.locales'))],
            'country_code' => ['nullable', 'string', 'size:2'],
            'phone' => ['nullable', 'string', 'max:32'],
            'marketing_opt_in' => ['boolean'],
        ]);

        $user = $request->user();
        $user->update(['name' => $data['name'], 'locale' => $data['locale']]);

        $user->parentProfile()->updateOrCreate(
            ['user_id' => $user->id],
            [
                'country_code' => $data['country_code'] ?? null,
                'phone' => $data['phone'] ?? null,
                'marketing_opt_in' => (bool) ($data['marketing_opt_in'] ?? false),
            ],
        );

        return back()->with('success', __('Profile updated.'));
    }
}
