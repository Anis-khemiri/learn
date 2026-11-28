<?php

namespace App\Http\Controllers\Child;

use App\Domain\Identity\ChildSession;
use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ChildCertificateController extends Controller
{
    public function __construct(private readonly ChildSession $childSession) {}

    public function index(): Response
    {
        $child = $this->childSession->child();

        return Inertia::render('child/certificates', [
            'certificates' => $child->certificates()
                ->whereNull('revoked_at')
                ->with('course.translations')
                ->latest('issued_at')
                ->get()
                ->map(fn (Certificate $certificate) => [
                    'id' => $certificate->id,
                    'serial_number' => $certificate->serial_number,
                    'course_title_ar' => $certificate->course_title_ar,
                    'course_title' => $certificate->course?->translation(app()->getLocale())?->title,
                    'issued_at' => $certificate->issued_at?->toDateString(),
                ]),
        ]);
    }

    public function download(Certificate $certificate): StreamedResponse
    {
        $child = $this->childSession->child();

        abort_unless($certificate->child_id === $child->id, 403);
        abort_unless($certificate->pdf_path && Storage::disk('local')->exists($certificate->pdf_path), 404);

        return Storage::disk('local')->download($certificate->pdf_path, $certificate->serial_number.'.pdf');
    }
}
