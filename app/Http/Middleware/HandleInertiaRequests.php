<?php

namespace App\Http\Middleware;

use App\Domain\Identity\ChildSession;
use App\Models\Cart;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $child = $user ? app(ChildSession::class)->child() : null;

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'locale' => app()->getLocale(),
            'direction' => in_array(app()->getLocale(), ['ar', 'he', 'fa', 'ur'], true) ? 'rtl' : 'ltr',
            'locales' => config('lma.locales', ['en', 'ar', 'fr']),
            'brand' => config('lma.brand'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'locale' => $user->locale,
                    'roles' => $user->getRoleNames(),
                    'initials' => $user->initials(),
                ] : null,
            ],
            'activeChild' => $child ? [
                'id' => $child->id,
                'display_name' => $child->display_name,
                'avatar_key' => $child->avatar_key,
                'age_group' => $child->ageGroup?->code,
            ] : null,
            'cartCount' => $user ? (int) Cart::where('user_id', $user->id)->withCount('items')->first()?->items_count : 0,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
