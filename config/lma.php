<?php

return [
    'brand' => [
        'name' => 'Little Muslim Academy',
        'name_ar' => 'أَكَادِيمِيَّةُ الْمُسْلِمِ الصَّغِيرِ',
        'support_email' => env('LMA_SUPPORT_EMAIL', 'support@littlemuslimacademy.test'),
    ],

    'locales' => ['en', 'ar', 'fr'],
    'default_locale' => 'en',
    'child_locale' => 'ar',

    'currency' => env('LMA_CURRENCY', 'USD'),
    'supported_currencies' => ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],

    /*
     | Publication gate. Religious content must pass linguistic, Islamic and
     | educational review before a lesson can go live.
     */
    'require_content_reviews' => (bool) env('LMA_REQUIRE_CONTENT_REVIEWS', true),
    'min_tashkeel_coverage' => (float) env('LMA_MIN_TASHKEEL_COVERAGE', 70),

    'video' => [
        'provider' => env('LMA_VIDEO_PROVIDER', 'youtube'),
        'youtube_nocookie' => (bool) env('LMA_YOUTUBE_NOCOOKIE', true),
        'bunny_library_id' => env('BUNNY_STREAM_LIBRARY_ID'),
        'bunny_token_key' => env('BUNNY_STREAM_TOKEN_KEY'),
    ],

    'payments' => [
        'gateway' => env('LMA_PAYMENT_GATEWAY', 'manual'),
        'manual' => [
            'bank_name' => env('LMA_BANK_NAME', 'Bank details are configured in Settings'),
            'account_name' => env('LMA_BANK_ACCOUNT_NAME', 'Little Muslim Academy'),
            'iban' => env('LMA_BANK_IBAN', '—'),
            'swift' => env('LMA_BANK_SWIFT', '—'),
        ],
    ],

    'pricing' => [
        'single_course' => 19,
        'three_course_bundle' => 39,
        'six_course_bundle' => 79,
        'family_package' => 99,
    ],

    'certificate' => [
        'prefix' => 'LMA',
        'verify_route' => 'certificates.verify',
    ],
];
