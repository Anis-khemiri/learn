<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Learning\CertificateService;
use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCertificateController extends Controller
{
    public function __construct(private readonly CertificateService $certificates) {}

    public function index(Request $request): Response
    {
        abort_unless($request->user()->isStaff(), 403);

        $query = Certificate::query()->with(['child:id,display_name', 'course.translations'])->latest('issued_at');

        if ($search = trim((string) $request->query('q'))) {
            $query->where(fn ($q) => $q->where('serial_number', 'like', "%{$search}%")
                ->orWhere('child_display_name', 'like', "%{$search}%"));
        }

        return Inertia::render('admin/certificates/index', [
            'certificates' => $query->paginate(20)->withQueryString()->through(fn (Certificate $certificate) => [
                'id' => $certificate->id,
                'serial_number' => $certificate->serial_number,
                'child_name' => $certificate->child_display_name,
                'course_title_ar' => $certificate->course_title_ar,
                'issued_at' => $certificate->issued_at?->toDateString(),
                'revoked' => $certificate->revoked_at !== null,
                'verification_code' => $certificate->verification_code,
            ]),
            'filters' => ['q' => $request->query('q')],
        ]);
    }

    public function regenerate(Request $request, Certificate $certificate): RedirectResponse
    {
        abort_unless($request->user()->isAdmin(), 403);

        $this->certificates->regenerate($certificate);

        return back()->with('success', __('Certificate PDF regenerated.'));
    }
}
