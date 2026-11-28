<?php

namespace App\Domain\Catalog;

use App\Models\LessonTranslation;
use App\Support\Arabic;

/**
 * Makes "full tashkeel" measurable instead of aspirational.
 */
final class ContentQualityReport
{
    /**
     * @return array{
     *   letters:int, diacritics:int, coverage:float, has_latin:bool,
     *   issues:array<int,string>, passed:bool
     * }
     */
    public function analyse(?string $text): array
    {
        $text = (string) $text;
        $letters = Arabic::letterCount($text);
        $diacritics = Arabic::diacriticCount($text);
        $coverage = Arabic::tashkeelCoverage($text);
        $hasLatin = Arabic::hasLatin($text);

        $issues = [];

        if ($letters === 0) {
            $issues[] = __('No Arabic text detected.');
        }

        if ($hasLatin) {
            $issues[] = __('Latin characters found inside Arabic content.');
        }

        if ($coverage < (float) config('lma.min_tashkeel_coverage', 70)) {
            $issues[] = __('Tashkeel coverage is :percent% (minimum :min%).', [
                'percent' => $coverage,
                'min' => config('lma.min_tashkeel_coverage', 70),
            ]);
        }

        return [
            'letters' => $letters,
            'diacritics' => $diacritics,
            'coverage' => $coverage,
            'has_latin' => $hasLatin,
            'issues' => $issues,
            'passed' => $issues === [],
        ];
    }

    public function forTranslation(?LessonTranslation $translation): array
    {
        return $this->analyse($translation?->script_ar);
    }
}
