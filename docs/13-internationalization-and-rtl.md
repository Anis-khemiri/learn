# 13. Internationalization and RTL

## Locales

`config('lma.locales') = ['en','ar','fr']`; default public locale `en`; child shell `ar`. A parent can set a preference in `/parent/settings`; `/locale/{locale}` switches the interface for the current session.

## Server side

- `HandleInertiaRequests::share()` exposes `locale`, `direction`, `locales`, `brand`, `auth`, `activeChild`, `cartCount`, `flash`.
- Direction is `rtl` for `ar|he|fa|ur`, otherwise `ltr`.
- `resources/views/app.blade.php` sets `<html lang dir>` from the shared props, so RTL applies before React hydrates.
- Translation models (`HasTranslations`) are queried per locale with an Arabic fallback for canonical fields.

## Client side

`resources/js/lib/i18n.ts` holds dictionaries for `en`, `ar`, `fr` and exports `useI18n()` returning `{ t, locale, direction }`. Missing keys fall back to English. Interface strings use this helper; **educational content never does** — Arabic scripts come from the backend verbatim.

## RTL rules

- Use logical spacing utilities rather than `left/right`.
- Icons with intrinsic direction (chevrons, arrows) use `.rtl-flip`.
- Arabic text uses `.arabic-text` (Naskh font, `line-height: 2.1`) to keep tashkeel readable.
- Numbers/dates are passed as ISO or plain strings; avoid locale-sensitive JS formatting of Arabic content.

## Subtitles

`subtitle_tracks` provide optional `ar/en/fr` text tracks. They are supplementary; see `09-video-delivery.md`.
