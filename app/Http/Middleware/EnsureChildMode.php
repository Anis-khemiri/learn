<?php

namespace App\Http\Middleware;

use App\Domain\Identity\ChildSession;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks child routes unless a parent has selected a child in this session.
 */
class EnsureChildMode
{
    public function __construct(private readonly ChildSession $childSession) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()) {
            return redirect()->route('login');
        }

        if (! $this->childSession->child()) {
            return redirect()
                ->route('parent.children.index')
                ->with('error', __('Choose a child profile to enter the learning space.'));
        }

        return $next($request);
    }
}
