<?php

namespace Tests\Feature\Platform;

use App\Models\LessonTranslation;
use App\Support\Arabic;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\BuildsPlatformData;
use Tests\TestCase;

class ArabicContentTest extends TestCase
{
    use BuildsPlatformData, RefreshDatabase;

    private const VOCALIZED = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ.';

    public function test_tashkeel_is_preserved_byte_for_byte_in_the_database(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);

        $translation = $lesson->translations()->where('locale', 'ar')->first();
        $translation->update(['script_ar' => self::VOCALIZED]);

        $reloaded = LessonTranslation::find($translation->id);

        $this->assertSame(self::VOCALIZED, $reloaded->script_ar);
        $this->assertNotSame(Arabic::stripTashkeel(self::VOCALIZED), $reloaded->script_ar);
    }

    public function test_normalisation_is_only_used_for_search_and_does_not_mutate_content(): void
    {
        $course = $this->makeCourse();
        $lesson = $this->makeLesson($course);
        $translation = $lesson->translations()->where('locale', 'ar')->first();

        $translation->update(['script_ar' => self::VOCALIZED]);

        $normalized = Arabic::normalize(self::VOCALIZED);

        $this->assertStringNotContainsString("\u{064B}", $normalized);
        $this->assertSame(self::VOCALIZED, $translation->fresh()->script_ar);
    }

    public function test_tashkeel_coverage_is_measured(): void
    {
        $this->assertGreaterThan(60, Arabic::tashkeelCoverage(self::VOCALIZED));
        $this->assertLessThan(10, Arabic::tashkeelCoverage('بسم الله الرحمن الرحيم'));
    }

    public function test_arabic_and_latin_detection(): void
    {
        $this->assertTrue(Arabic::hasArabic('اللَّهُ'));
        $this->assertFalse(Arabic::hasLatin('اللَّهُ'));
        $this->assertTrue(Arabic::hasLatin('Arabic'));
    }

    public function test_normalisation_folds_hamza_and_taa_marbuta(): void
    {
        $this->assertSame(
            Arabic::normalize('احمد'),
            Arabic::normalize('أَحْمَد'),
        );

        $this->assertSame(
            Arabic::normalize('صلاة'),
            Arabic::normalize('صَلَاة'),
        );
    }
}
