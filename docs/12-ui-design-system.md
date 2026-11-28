# 12. UI design system

## Tokens (`resources/css/app.css`, Tailwind 4 `@theme`)

- Brand palette: teal (`#0f766e` family) + gold (`#d4a72c` family), warm off-white backgrounds.
- Fonts: `Tajawal` for UI, `Noto Naskh Arabic` for Arabic educational text, `Instrument Sans` fallback.
- `--radius: 0.75rem`; soft shadows; pattern dots motif.
- Component classes: `.lma-container`, `.arabic-text`, `.pattern-dots`, `.child-card`, `.rtl-flip`.

## Shared platform components (`resources/js/components/lma/`)

| Component | Use |
|---|---|
| `Logo`, `LocaleSwitcher`, `FlashMessages` | chrome |
| `PageHero`, `EmptyState`, `Pagination` | layout |
| `CourseCard`, `StatCard`, `ProgressBar` | data display |
| `StatusBadge`, `ChildAvatar`, `VideoPlayer` | domain display |
| `Field`, `ConfirmAction` | forms and destructive actions |

Starter-kit shadcn-style primitives remain in `resources/js/components/ui/` (button, card, input, select, dialog, badge, alert, sidebar, sonner, tooltip, etc.).

## Shell differences

- **Public**: sticky marketing header, locale switcher, trust strip, long footer with legal links.
- **Parent**: compact dashboard navigation, quick link to kid mode, cart badge, account menu.
- **Child**: Arabic labels, large playful controls, avatar, progress and reward emphasis, parent-gate exit; no subscription/marketing language.
- **Admin**: dark fixed sidebar, dense tables, filters, audit/settings access.

## Accessibility

- Skip links in public/child shells.
- `aria-label` on icon-only controls, `role="status"`/`role="alert"` for flash messages, `role="progressbar"` for progress.
- Semantic landmarks (`header`, `nav`, `main`, `footer`), focus-visible rings from UI primitives.
- RTL-safe logical properties: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`; directional icons flipped with `.rtl-flip`.

## Responsiveness

Mobile-first Tailwind breakpoints; collapsible navigation in every shell; admin sidebar collapses to an overlay below `lg`.
