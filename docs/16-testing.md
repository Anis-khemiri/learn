# 16. Testing

The project uses PHPUnit (starter-kit default).

## Run

```bash
php artisan test                       # full suite
php artisan test tests/Feature/Platform # platform suite
npm run build                          # frontend type/build check
```

The test database is configured in `phpunit.xml`. Use a separate MySQL database so tests never touch development data.

## Platform suites (`tests/Feature/Platform/`)

| Test | Coverage |
|---|---|
| `AuthorizationTest` | role gates, parent ownership, staff-only admin areas |
| `CourseAccessTest` | unpublished course/lesson isolation, preview flag, enrolment requirement |
| `PaymentTest` | no enrolment before verified payment, amount/currency mismatch, idempotency, refund rules |
| `QuizGrader` (`QuizGradingTest`) | correct answers, pass threshold, no `is_correct` leakage in client payload |
| `PublishGuardTest` | missing Arabic title, video, reviews, low tashkeel block publication |
| `ProgressTest` | server-side completion rules, only published lessons counted, certificate eligibility |
| `ArabicContentTest` | diacritic coverage helper, Arabic script preservation |
| `PrivacyTest` | masked certificate name, child profile isolation |
| `ChildShellTest` | child dashboard renders with quizzes, child shell forces Arabic/RTL |

Shared fixtures: `tests/Concerns/BuildsPlatformData.php`.

Final result: **88/88 passing, 276 assertions** (full suite, including starter-kit tests) and `npm run build` succeeds. Earlier in the build, one test failed because the certificate-verification page did not exist yet; the page is now implemented.

## Starter-kit suites

Authentication, email verification, password reset/confirmation, 2FA, registration, settings profile/security and dashboard tests remain from the starter kit and must stay green.

## Manual QA checklist

- RTL: switch to Arabic; confirm `<html dir="rtl">`, logical spacing, flipped chevrons, readable tashkeel.
- Child mode: enter as parent, navigate to `/learn`, attempt direct URL to an unenrolled lesson (must be denied), exit via parent gate.
- Commerce: add to cart → checkout → verify **no** enrolment exists until admin marks payment paid → enrolment appears → progress/quiz/certificate flow works.
- Content: attempt to publish a seeded draft (must be blocked by missing reviews/video), approve three stages, attach a ready video, publish.
- Certificate: download PDF and verify Arabic shaping; verify public code page masks the child's name.
