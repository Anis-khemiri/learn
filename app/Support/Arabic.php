<?php

namespace App\Support;

/**
 * Arabic text utilities that never destroy the original content.
 *
 * The canonical text is always preserved byte-for-byte. Normalisation is only
 * ever applied to derived search columns and comparison keys.
 *
 * All Arabic literals are written as Unicode escapes so that this file stays
 * encoding-safe regardless of the editor or server locale.
 */
final class Arabic
{
    /** Harakat + Quranic annotation marks + tatweel. */
    private const DIACRITICS = '/[\x{0610}-\x{061A}\x{064B}-\x{065F}\x{0670}\x{06D6}-\x{06ED}\x{0640}]/u';

    public static function stripTashkeel(string $text): string
    {
        return preg_replace(self::DIACRITICS, '', $text) ?? $text;
    }

    /**
     * Diacritic-insensitive comparison key (search only, never stored as content).
     */
    public static function normalize(string $text): string
    {
        $text = self::stripTashkeel($text);

        $text = str_replace(
            ["\u{0623}", "\u{0625}", "\u{0622}", "\u{0671}", "\u{0649}"],
            ["\u{0627}", "\u{0627}", "\u{0627}", "\u{0627}", "\u{064A}"],
            $text,
        );

        $text = str_replace(["\u{0629}"], ["\u{0647}"], $text);
        $text = str_replace(["\u{0624}"], ["\u{0648}"], $text);
        $text = str_replace(["\u{0626}"], ["\u{064A}"], $text);

        $text = preg_replace('/[\x{060C}\x{061B}\x{061F}\x{066A}-\x{066D}\x{06D4}]/u', ' ', $text) ?? $text;
        $text = preg_replace('/\s+/u', ' ', $text) ?? $text;

        return trim($text);
    }

    public static function hasArabic(string $text): bool
    {
        return (bool) preg_match('/[\x{0600}-\x{06FF}]/u', $text);
    }

    public static function hasLatin(string $text): bool
    {
        return (bool) preg_match('/[A-Za-z]/', $text);
    }

    public static function letterCount(string $text): int
    {
        return (int) preg_match_all('/[\x{0621}-\x{064A}\x{066E}-\x{06D3}]/u', self::stripTashkeel($text));
    }

    public static function diacriticCount(string $text): int
    {
        return (int) preg_match_all('/[\x{064B}-\x{0652}\x{0670}]/u', $text);
    }

    /**
     * Percentage of Arabic letters that carry at least one haraka.
     * Used by the content QA report to make "full tashkeel" verifiable.
     */
    public static function tashkeelCoverage(string $text): float
    {
        $letters = self::letterCount($text);

        if ($letters === 0) {
            return 0.0;
        }

        $marked = (int) preg_match_all('/[\x{0621}-\x{064A}][\x{064B}-\x{0652}\x{0670}]/u', $text);

        return round($marked / $letters * 100, 1);
    }

    public static function excerpt(string $text, int $limit = 120): string
    {
        $plain = trim(preg_replace('/\s+/u', ' ', self::stripTashkeel($text)) ?? $text);

        return mb_strlen($plain) <= $limit ? $plain : mb_substr($plain, 0, $limit)."\u{2026}";
    }
}
