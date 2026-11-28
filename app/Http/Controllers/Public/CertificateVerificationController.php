<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Inertia\Inertia;
use Inertia\Response;

class CertificateVerificationController extends Controller
{
    public function __invoke(string $code): Response
    {
        $certificate = Certificate::query()
            ->where('verification_code', mb_strtoupper($code))
            ->with(['course.translations'])
            ->first();

        return Inertia::render('public/certificates/verify', [
            'found' => $certificate !== null,
            'valid' => $certificate !== null && $certificate->revoked_at === null,
            'certificate' => $certificate ? [
                'serial_number' => $certificate->serial_number,
                'child_name' => $this->maskName($certificate->child_display_name),
                'course_title_ar' => $certificate->course_title_ar,
                'course_title' => $certificate->course?->translation(app()->getLocale())?->title,
                'issued_at' => $certificate->issued_at?->toDateString(),
                'revoked_at' => $certificate->revoked_at?->toDateString(),
            ] : null,
        ]);
    }

    /**
     * Show only the first name to avoid exposing a child's full identity.
     */
    private function maskName(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name)) ?: [];

        return $parts[0] ?? $name;
    }
}
