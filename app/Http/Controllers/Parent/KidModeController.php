<?php

namespace App\Http\Controllers\Parent;

use App\Domain\Identity\ChildSession;
use App\Http\Controllers\Controller;
use App\Models\ChildProfile;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class KidModeController extends Controller
{
    public function __construct(private readonly ChildSession $childSession) {}

    public function enter(Request $request, ChildProfile $child): RedirectResponse
    {
        $this->authorize('view', $child);

        $this->childSession->activate($request->user(), $child);

        $child->update(['last_active_at' => now()]);

        return redirect()->route('learn.dashboard');
    }

    public function exit(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'string']]);

        if (! $this->childSession->passGate($request->input('password'))) {
            throw ValidationException::withMessages([
                'password' => __('The password is incorrect.'),
            ]);
        }

        $this->childSession->forget();

        return redirect()->route('parent.dashboard')->with('success', __('You are back in the parent area.'));
    }

    public function gate(Request $request): RedirectResponse
    {
        $request->validate(['password' => ['required', 'string']]);

        if (! $this->childSession->passGate($request->input('password'))) {
            throw ValidationException::withMessages([
                'password' => __('The password is incorrect.'),
            ]);
        }

        return back()->with('success', __('Parental gate unlocked.'));
    }
}
