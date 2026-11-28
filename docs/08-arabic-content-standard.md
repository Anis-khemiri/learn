# 8. Arabic content standard

## Canonical language

- `ar` is the canonical educational locale. `en`/`fr` translations are interface aids and optional subtitles.
- Narration scripts are Arabic only. English/French text must never replace the Arabic lesson script or voiceover.
- Full tashkeel is mandatory in lesson scripts and Islamic formulas (duas, adhkar, Qur'anic quotes).

## Implementation

- `App\Support\Arabic` provides Unicode-safe diacritic detection and `tashkeelCoverage()` used by `PublishGuard` and `ContentQualityReport`.
- Arabic range detection uses Unicode escapes (not literal-range regex that can break on some PCRE builds).
- The frontend renders Arabic content with the `arabic-text` CSS class (`Noto Naskh Arabic`, generous line-height) so diacritics are not clipped.
- All Arabic fields are stored as UTF-8 (`utf8mb4`) and passed through Inertia unchanged; no client-side transliteration, normalization or diacritic stripping.

## Seeded content note

The seeded sample script currently measures ~75.8% tashkeel coverage. The platform test threshold is `>60%`; the production publish gate remains at the configured 70% default, so seed data is illustrative and still unpublished.

## Authoring checklist

- [ ] Arabic title present (`title_ar`) for every lesson and section.
- [ ] Script written in Classical Arabic with full tashkeel; no romanisation.
- [ ] Qur'anic verses and hadiths referenced with source where used.
- [ ] Age-appropriate vocabulary and length for the assigned age group.
- [ ] Subtitles (if any) are supplementary `subtitle_tracks`, not replacements.
- [ ] Three review approvals recorded before publish attempt.
