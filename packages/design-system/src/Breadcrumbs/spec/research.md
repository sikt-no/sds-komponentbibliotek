# Breadcrumb — Best practices

**Component category:** Navigation landmark — hierarchical location trail with links
**Captured:** 2026-12-14

## WAI-ARIA Authoring Practices

- **Pattern:** Breadcrumb — https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
- **Roles:** `navigation` (implicit on `<nav>`)

No keyboard-specific interaction table is defined for breadcrumbs — they are static links, not a composite widget. Users Tab/Shift+Tab through the links as normal.

| Key       | Action                          |
| --------- | ------------------------------- |
| Tab       | Move focus to the next link     |
| Shift+Tab | Move focus to the previous link |
| Enter     | Follow the focused link         |

- **ARIA attributes:**

| Attribute      | On element                             | Value / state                                                                                                          |
| -------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `aria-label`   | `<nav>`                                | `"Breadcrumb"` (or localised equivalent); required to distinguish the landmark from other `<nav>` elements on the page |
| `aria-current` | Last `<a>` in the trail (current page) | `"page"`                                                                                                               |

- **Name computation:** `<nav aria-label="Breadcrumb">` wins when no heading inside the nav is meant to label it. If a heading is present and already labels the landmark use `aria-labelledby` instead. The APG example uses `aria-label="Breadcrumb"` on the `<nav>`.

**Note:** If the current-page item is plain text (no `<a>`), `aria-current` is optional. However the modern-web-guidance `breadcrumbs` guide recommends keeping it a link to maintain a consistent trail structure.

## Modern web platform notes

Source: `breadcrumbs` guide — `npx -y modern-web-guidance@latest retrieve "breadcrumbs"`

- Use `<nav aria-label="Breadcrumbs">` wrapping `<ol>` → `<li>` → `<a>`. Order conveys hierarchy; `<ol>` is correct, not `<ul>`.
- Separators are **decorative**. Generate them in CSS with an empty alt to keep them out of the accessibility tree:
  ```css
  .breadcrumb > ol > li + li::before {
    content: "/" / "";
  }
  ```
  For icon separators (e.g. `CaretRight` from `@sikt/sds-icons`), render the icon and mark it `aria-hidden="true"`. The SDS icons ship with `aria-hidden="true"` by default — no extra span needed.
- Keep `aria-current="page"` on a link (not a `<span>`) so the trail structure is consistent.
- Lay out with `display: flex; flex-wrap: wrap; align-items: center; gap` on the `<ol>` and reset list styles.
- Underline links at rest (or at minimum on hover/focus) to avoid a colour-only distinction.
- Provide `:focus-visible` with at least `3:1` contrast against the background. For the inset ring shown in figma.md use `outline-offset: -4px; border-radius: 4px`.
- Lift the focused link above siblings: `position: relative; z-index: 1` on `a:focus-visible` to prevent neighbour overlap clipping the outline.
- In `forced-colors: active`, restore borders and underline on `[aria-current="page"]` since backgrounds are removed.
- **Long trails:** collapse middle items on narrow containers, keeping first item and last two; expose hidden links via a `"…"` button/popup. This maps to Figma's `screen=Small` variant (which shows only a back link). See conflict note below.
- **Don't include the role name in the `aria-label` value:** `aria-label="Breadcrumb"` will be announced as "Breadcrumb, navigation" — correct. `aria-label="Breadcrumb navigation"` will read "Breadcrumb navigation, navigation" — redundant.
- Safari removes list semantics from `<ol>` with `list-style: none` or `display: flex`/`grid`. Add `role="list"` on the `<ol>` to restore them in that browser.

## MDN — browser-native behaviour

- `<nav>` has implicit ARIA role `navigation`. No `role="navigation"` attribute is needed. — https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/nav
- When a page contains multiple `<nav>` elements, each must have a unique accessible name via `aria-label` or `aria-labelledby` so assistive-technology users can distinguish them.
- `<nav>` itself has no native keyboard behaviour — it is a pure landmark. All keyboard interaction comes from the `<a>` links inside it.
- No browser-native collapse or truncation; the small-screen variant must be authored explicitly.

## GOV.UK Design System notes

- **Content / copy:** Start the trail with the home page; end with the parent section of the current page. Do **not** include the current page's own name as the last item. — https://design-system.service.gov.uk/components/breadcrumbs/
- **When to use:** When the user needs to understand and move between multiple levels of a website hierarchy.
- **When not to use:** Flat-structure sites; linear journeys (e.g. checkout, multi-step forms); pages that already have sufficient contextual navigation (sidebars, etc.).
- **Placement:** Always at the top of the page, before the `<main>` element.
- **Mobile collapse:** GOV.UK shows only the first and last items on mobile (`collapseOnMobile`). The SDS Figma design instead shows only a "back" link (ArrowLeft + "Tilbake") on `screen=Small` — different UX strategy (see conflicts).
- **Markup:** `<nav aria-label="Breadcrumb"><ol>…</ol></nav>` — same structure as APG.
- **Research findings:** No explicit user-testing results published on the page.

## Focus management

- No focus trapping — breadcrumbs are static navigation, not a composite widget.
- Focus ring: 2px outline, `outline-offset: -4px`, `border-radius: 4px` (inset, as shown in figma.md). This avoids clashing with the bottom indicator / hover underline.
- `:focus-visible` only — do not style `:focus` without `:focus-visible`; native browser focus indication is preferred where it meets contrast.
- No focus-return requirement — links navigate away; no programmatic return needed.

## Conflicts between sources

- **Small-screen strategy** — GOV.UK collapses to first + last items. The SDS Figma `screen=Small` renders only a single "back" link (the parent level, not the first). These are distinct UX strategies; the Figma design takes priority for SDS. Implement as a separate branch, not a CSS-collapse of the full trail.
- **Current-page as link vs. text** — APG says `aria-current` is optional if the item is not a link; modern-web-guidance says keep it a link for structural consistency. Lean: keep the current-page item as an `<a aria-current="page">` to maintain a uniform list structure and allow users to copy/share the current URL.

## Open questions

- **`aria-label` localisation on `<nav>`:** The figma.md shows Norwegian link text but no nav label. Confirm whether the `aria-label` value ("Breadcrumb" / "Brødsmulesti") must be consumer-supplied (via prop) or whether the component should default to a locale-resolved string using the `locale | labels` i18n pattern.
- **`screen=Small` implementation:** Figma shows an ArrowLeft icon + "Tilbake" (back link). Should this be rendered as `<a href={parentHref}>← Tilbake</a>` derived from the last non-current item in `children`, or should the consumer pass a dedicated `backHref` / `backLabel` prop? The slot approach in Figma doesn't map cleanly to either.
- **`ol` + `role="list"` for Safari:** Confirm whether the project's browser support policy requires the `role="list"` workaround on the `<ol>` when `list-style` is reset.

## Follow-ups

- GOV.UK omits the current page from the trail; Figma demo includes it as the final non-link item. Align the copywriting guidance in the Storybook description once the API is settled.
- The modern-web-guidance `breadcrumbs` guide documents a "long trails" collapse pattern (…-button) that could be a future enhancement for deeply nested hierarchies; not in scope for v1.
- Figma's `screen=Small` back-link i18n default is "Tilbake" — this should flow through the standard `locale | labels` pattern (see `project_i18n-pagination-pattern.md`).
- The `border/primary-hover` and `border/primary-pressed` Figma tokens that drive the underline-thickness change are worth verifying against the actual CSS token names before implementation (see `feedback_verify-subagent-tokens.md`).
