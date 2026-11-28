<?php

namespace App\Http\Controllers\Parent;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class CertificateController extends Controller
{
    public function index(Request $request): Response
    {
        $childIds = $request->user()->children()->pluck('id');

        $certificates = Certificate::query()
            ->whereIn('child_id', $childIds)
            ->with(['child', 'course.translations'])
            ->latest('issued_at')
            ->get()
            ->map(fn (Certificate $certificate) => [
                'id' => $certificate->id,
                'public_id' => $certificate->public_id,
                'serial_number' => $certificate->serial_number,
                'child_name' => $certificate->child?->display_name,
                'course_title' => $certificate->course?->translation(app()->getLocale())?->title,
                'course_title_ar' => $certificate->course_title_ar,
                'issued_at' => $certificate->issued_at?->toDateString(),
                'verification_code' => $certificate->verification_code,
                'revoked' => $certificate->revoked_at !== null,
            ]);

        return Inertia::render('parent/certificates/index', [
            'certificates' => $certificates,
        ]);
    }

    public function download(Request $request, Certificate $certificate): StreamedResponse
    {
        $this->authorize('download', $certificate);

        abort_unless($certificate->pdf_path && Storage::disk('local')->exists($certificate->pdf_path), 404);

        return Storage::disk('local')->download($certificate->pdf_path, $certificate->serial_number.'.pdf');
    }
}
