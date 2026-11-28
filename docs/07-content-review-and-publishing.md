# 7. Content review and publishing

## Pipeline

```
Draft → Linguistic review → Islamic review → Educational review → Approved → Published
```

Each stage is a `content_reviews` row with `stage`, `decision` (`approved|changes_requested|rejected`) and reviewer notes. `content_revisions` snapshots content at submission time.

## The publish gate

`App\Domain\Catalog\PublishGuard` is the **only** class allowed to set a course live. `blockers(Course)` returns human-readable reasons; `publish()` throws `DomainException` if any blocker remains.

Per lesson it checks:

1. An Arabic title exists.
2. The lesson is either a free preview or has a **ready** video.
3. When `lma.require_content_reviews` is true (default), all three stages have an `approved` decision.
4. If an Arabic script exists, tashkeel coverage meets `lma.min_tashkeel_coverage` (default 70%).

On success it sets `status=published` and `published_at` on the course **and** its lessons, then writes an audit log (`course.published`). `unpublish()` returns the course to draft and logs.

## Why this matters

Course visibility (`Course::published()`) requires **both** status and timestamp. A half-set status cannot leak content. The admin UI displays blockers but cannot override them — the server refuses illegal transitions.

## Seeded content

`CourseSeeder` creates the 30-lesson / 6-section "My First Islam" skeleton but deliberately leaves everything in draft. Nothing religious is publicly visible until the three reviews and video preparation are complete.

## Re-review policy

Any edit to a published lesson's Arabic script or video must create a new revision and reset the affected review approvals. Publication then requires a fresh pass through `PublishGuard` (unpublish → review → publish).
