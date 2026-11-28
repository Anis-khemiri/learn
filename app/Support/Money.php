<?php

namespace App\Support;

final class Money
{
    public static function round(float|string $amount): float
    {
        return round((float) $amount, 2);
    }

    public static function format(float|string $amount, string $currency = 'USD', ?string $locale = null): string
    {
        $locale ??= app()->getLocale();
        $amount = (float) $amount;

        if (class_exists(\NumberFormatter::class)) {
            $formatter = new \NumberFormatter($locale, \NumberFormatter::CURRENCY);

            return $formatter->formatCurrency($amount, $currency) ?: self::plain($amount, $currency);
        }

        return self::plain($amount, $currency);
    }

    public static function plain(float|string $amount, string $currency = 'USD'): string
    {
        return $currency.' '.number_format((float) $amount, 2, '.', ',');
    }

    public static function minorUnits(float|string $amount): int
    {
        return (int) round((float) $amount * 100);
    }
}
