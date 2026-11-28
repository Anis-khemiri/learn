<?php

namespace App\Domain\Learning;

use App\Models\Certificate;
use App\Models\ChildProfile;
use App\Models\Course;
use App\Models\CourseProgress;
use App\Support\Audit;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Mpdf\Mpdf;

final class CertificateService
{
    public function issueIfEligible(ChildProfile $child, Course $course): ?Certificate
    {
        $progress = CourseProgress::query()
            ->where('child_id', $child->id)
            ->where('course_id', $course->id)
            ->first();

        if (! $progress || $progress->percent < 100 || ! $course->certificate_enabled) {
            return null;
        }

        return $this->issue($child, $course);
    }

    public function issue(ChildProfile $child, Course $course, ?int $issuedBy = null): Certificate
    {
        $existing = Certificate::query()
            ->where('child_id', $child->id)
            ->where('course_id', $course->id)
            ->whereNull('revoked_at')
            ->first();

        if ($existing) {
            return $existing;
        }

        $arabic = $course->arabic();

        $certificate = Certificate::create([
            'serial_number' => $this->nextSerial(),
            'child_id' => $child->id,
            'course_id' => $course->id,
            'child_display_name' => $child->display_name,
            'course_title_ar' => $arabic?->title ?? $course->slug,
            'issued_at' => now(),
            'issued_by' => $issuedBy,
        ]);

        $certificate->pdf_path = $this->renderPdf($certificate);
        $certificate->save();

        Audit::log('certificate.issued', $certificate, [], [
            'child_id' => $child->id,
            'course_id' => $course->id,
        ]);

        return $certificate;
    }

    public function regenerate(Certificate $certificate): Certificate
    {
        $certificate->pdf_path = $this->renderPdf($certificate);
        $certificate->save();

        return $certificate;
    }

    private function nextSerial(): string
    {
        do {
            $serial = 'LMA-'.now()->format('Y').'-'.strtoupper(Str::random(6));
        } while (Certificate::where('serial_number', $serial)->exists());

        return $serial;
    }

    private function renderPdf(Certificate $certificate): string
    {
        $tempDir = storage_path('app/mpdf');

        if (! is_dir($tempDir)) {
            mkdir($tempDir, 0775, true);
        }

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4-L',
            'margin_left' => 0,
            'margin_right' => 0,
            'margin_top' => 0,
            'margin_bottom' => 0,
            'tempDir' => $tempDir,
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
            'default_font' => 'xbriyaz',
        ]);

        $verifyUrl = route('certificates.verify', ['code' => $certificate->verification_code]);
        $date = $certificate->issued_at->translatedFormat('d F Y');

        $html = view('certificates.pdf', [
            'certificate' => $certificate,
            'verifyUrl' => $verifyUrl,
            'date' => $date,
        ])->render();

        $mpdf->WriteHTML($html);

        $path = 'certificates/'.$certificate->public_id.'.pdf';

        Storage::disk('local')->put($path, $mpdf->Output('', 'S'));

        return $path;
    }
}
