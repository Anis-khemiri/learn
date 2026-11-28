<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Media\VideoManager;
use App\Domain\Settings\SettingsRepository;
use App\Http\Controllers\Controller;
use App\Support\Audit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminSettingsController extends Controller
{
    public function __construct(
        private readonly SettingsRepository $settings,
        private readonly VideoManager $videos,
    ) {}

    public function edit(Request $request): Response
    {
        abort_unless($request->user()->isAdmin(), 403);

        return Inertia::render('admin/settings', [
            'settings' => [
                'brand.name' => $this->settings->get('brand.name', config('lma.brand.name')),
                'brand.name_ar' => $this->settings->get('brand.name_ar', config('lma.brand.name_ar')),
                'brand.support_email' => $this->settings->get('brand.support_email', config('lma.brand.support_email')),
                'payments.manual.bank_name' => $this->settings->get('payments.manual.bank_name', config('lma.payments.manual.bank_name')),
                'payments.manual.account_name' => $this->settings->get('payments.manual.account_name', config('lma.payments.manual.account_name')),
                'payments.manual.iban' => $this->settings->get('payments.manual.iban', config('lma.payments.manual.iban')),
                'payments.manual.swift' => $this->settings->get('payments.manual.swift', config('lma.payments.manual.swift')),
                'content.min_tashkeel_coverage' => $this->settings->get('content.min_tashkeel_coverage', config('lma.min_tashkeel_coverage')),
                'content.require_reviews' => $this->settings->get('content.require_reviews', config('lma.require_content_reviews')),
            ],
            'videoProviders' => $this->videos->catalogue(),
            'gateway' => config('lma.payments.gateway'),
            'locales' => config('lma.locales'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        abort_unless($request->user()->isAdmin(), 403);

        $data = $request->validate([
            'brand.name' => ['required', 'string', 'max:120'],
            'brand.name_ar' => ['required', 'string', 'max:120'],
            'brand.support_email' => ['required', 'email', 'max:160'],
            'payments.manual.bank_name' => ['nullable', 'string', 'max:160'],
            'payments.manual.account_name' => ['nullable', 'string', 'max:160'],
            'payments.manual.iban' => ['nullable', 'string', 'max:60'],
            'payments.manual.swift' => ['nullable', 'string', 'max:40'],
            'content.min_tashkeel_coverage' => ['required', 'numeric', 'min:0', 'max:100'],
            'content.require_reviews' => ['boolean'],
        ]);

        foreach ($data as $key => $value) {
            [$group] = explode('.', $key);
            $this->settings->set($key, $value, $group, is_bool($value) ? 'boolean' : (is_numeric($value) ? 'number' : 'string'));
        }

        Audit::log('settings.updated', null, [], ['keys' => array_keys($data)]);

        return back()->with('success', __('Settings saved.'));
    }
}
