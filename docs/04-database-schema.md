# 4. Database schema

Migrations are grouped in `database/migrations` and use `utf8mb4`. Translation tables have **no timestamps** (`public $timestamps = false` on the translation models).

## Entity groups

### Identity
- `users` — parents/staff; Fortify fields plus `locale`, `country_code`, `phone`, marketing opt-in.
- `parent_profiles` — one-per-parent extension.
- `child_profiles` — belongs to a parent; `display_name`, `birth_year`, `avatar_key`, `locale`, `archived_at`, `age_group_id`.
- Spatie `roles`/`permissions`/`model_has_*` tables.

### Catalogue
- `age_groups`, `categories` + `category_translations`.
- `courses` + `course_translations` — status, published_at, sort_order, thumbnail, featured, age_group_id, category_id.
- `sections` + `section_translations`.
- `lessons` + `lesson_translations` — duration, `is_preview`, status, published_at, `script_ar`, `script_en`, `script_fr`, subtitle/attachment relations.
- `videos`, `subtitle_tracks`, `lesson_attachments`, `scenes`, `lesson_productions`.
- `quizzes` + `quiz_translations`, polymorphic `quizable` (lesson or course), `questions` + `question_translations`, `answers` + `answer_translations`.

### Review workflow
- `content_revisions` — snapshots of submitted content.
- `content_reviews` — stage (`linguistic|islamic|educational`), decision, reviewer, notes.

### Learning
- `enrollments` — child/course/source/granted_at/revoked_at.
- `lesson_progress`, `course_progress`, `learning_activities`.
- `quizzes`, `quiz_attempts`, `quiz_responses`.
- `badges`, `child_badges`.
- `certificates` — serial_number, verification_code, child_display_name, course_title_ar, issued_at, revoked_at, pdf_path.

### Commerce
- `products` + `product_translations`, `bundle_items`, `carts`, `cart_items`.
- `coupons`, `coupon_redemptions`.
- `orders`, `order_items`, `payments`, `payment_events`, `refunds`.

### Platform
- `settings`, `audit_logs`, `contact_messages`, `emails`, `faqs` + `faq_translations`, `posts` + `post_translations`, `testimonials`.
- `video_access_logs`.

## Key indexes / invariants

- Active enrolment is unique per `(child_id, course_id)` via `updateOrCreate` in `PaymentService`.
- Paid order idempotency: `PaymentService::markPaid()` returns an existing paid payment and locks the order row.
- `Course::scopePublished` requires **both** `status = published` and non-null `published_at`.
- Certificate verification codes are unique, uppercase, and looked up without revealing the child's full name.

## Portability note

Validation rules (Arabic script, age ranges, review stages) are enforced in application code and validation rather than database `CHECK` constraints, so the schema works on MariaDB versions commonly shipped by shared hosts.
