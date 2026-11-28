<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $supported = config('lma.locales', ['en', 'ar', 'fr']);

        // The child shell is always Arabic/RTL. Arabic is the educational
        // language, so interface locale must not be inherited from the parent.
        if ($request->is('learn') || $request->is('learn/*')) {
            app()->setLocale(config('lma.child_locale', 'ar'));

            return $next($request);
        }

        $locale = $request->query('lang')
            ?? session('locale')
            ?? $request->user()?->locale
            ?? config('lma.default_locale', 'en');

        if (! in_array($locale, $supported, true)) {
            $locale = config('lma.default_locale', 'en');
        }

        if ($request->query('lang') && in_array($request->query('lang'), $supported, true)) {
            session(['locale' => $locale]);
        }

        app()->setLocale($locale);

        return $next($request);
    }
}
