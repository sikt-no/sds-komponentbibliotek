# Breadcrumb — Spec

**Figma:** [Breadcrumbs](https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3882)
**Component folder:** `packages/design-system/src/Breadcrumb/`
**Replaces:** `@sikt/sds-breadcrumbs`
**Last synced:** 2026-12-14
**Sources:** `./figma.md`, `./research.md`, `./prior-art.md`
**Follow-ups:** `./followups.md`

> This spec describes **what Figma plans + what best-practice sources prescribe.** It does not propose props, types, CSS, or folder layout — those are the implementation step's call.

## Resolved tradeoffs

- **Small-screen (`screen=Small`) variant**
  - Figma: `screen=Small` renders a single back-link (ArrowLeft icon + "Tilbake") replacing the full trail.
  - Spec: Dropped from the component. Consumers who need a back-link on small screens implement it themselves with a plain link.
  - Reason: It is a consumer-level layout concern, not a component variant; keeping it in the component adds API surface with no reusable value.

- **Separator rendering**
  - Figma: `CaretRight` SVG icon between each item.
  - Research: Icons rendered as `aria-hidden` are acceptable; SDS icons ship `aria-hidden="true"` by default.
  - Prior art: Legacy uses CSS `::after { content: "/" }` only — no SVG icons.
  - Spec: Render `CaretRight` icons as internal parts, consistent with Figma.
  - Reason: Figma is explicit; the legacy CSS-slash approach is a legacy implementation detail, not design intent.

- **Current-page item — link or plain text**
  - Figma: Rendered as a non-interactive atom with `state=Current` (no underline, secondary colour).
  - Research: APG says `aria-current` is optional if the item is not a link; modern-web-guidance recommends keeping it as `<a aria-current="page">` for structural consistency and URL sharing.
  - Spec: Render the current-page item as `<a aria-current="page">`. The component sets `aria-current="page"` automatically on the last item in `children`.
  - Reason: Structural consistency and URL shareability; consistent with how SD3 Pagination handles `aria-current` internally.

## Decisions (resolved open questions)

- **Item list control:** Fully consumer-controlled via `children`. All items — including Home and the current page — are supplied by the consumer. The component does not render any items internally.
- **`aria-label` on `<nav>`:** HTMLAttributes passthrough. Consumer provides `aria-label` or `aria-labelledby`. No locale-resolved default; consistent with SD3 Pagination and ProgressIndicator.
- **`aria-current="page"` injection:** The component automatically sets `aria-current="page"` on the last item in `children`.
- **Safari `role="list"`:** `role="list"` is added to the `<ol>` to restore list semantics in Safari when `list-style` is reset.

## Overview

A horizontal navigation trail showing the user's current location within a site hierarchy. Use it when the site has multiple levels and users need to understand and move between them; skip it on flat-structure sites, linear journeys, or pages with sufficient contextual navigation.

## Variant axes

| Axis   | Values                  | Default    | Figma label mapping                             | Notes                                                            |
| ------ | ----------------------- | ---------- | ----------------------------------------------- | ---------------------------------------------------------------- |
| `size` | `Standard` \| `Compact` | `Standard` | Maps to `SizeDensity = "standard" \| "compact"` | Controls text size (18px vs 16px) and icon size (18×18 vs 16×16) |

## Interaction states

States apply to individual breadcrumb link atoms, not the container:

- **Default** — primary text colour, underline decoration
- **Hover** — `primary-hover` text colour, thicker underline (underline position shifts ~0.5–1px)
- **Pressed** — `primary-pressed` text colour, thicker underline
- **Focus** — same visual as Default/Hover + 2px inset focus ring, `border-radius: 4px`, `outline-offset: -4px`
- **Current** — `secondary` text colour, no underline, non-interactive (`aria-current="page"`, set automatically on last item)

## Slots

| Slot       | Content                                                                 | Constraint                                                                          |
| ---------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `children` | `Breadcrumb.Item` elements — all levels including home and current page | All items consumer-supplied; last item automatically receives `aria-current="page"` |

## Internal composition

| Internal part          | Rendered when                             | Notes                                                  |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------ |
| `CaretRight` separator | Between every adjacent pair of `children` | Internal; sized per `size` axis; `aria-hidden="true"`  |
| `aria-current="page"`  | On the last `<a>` in the trail            | Set automatically; consumer does not need to supply it |

## Icons used

### Slot icons

None — consumers supply item content, not icons.

### Internal icons

| Icon name    | Where it appears   | Size (Standard / Compact) | Notes                                                             |
| ------------ | ------------------ | ------------------------- | ----------------------------------------------------------------- |
| `CaretRight` | Between every item | 18×18 / 16×16             | `aria-hidden="true"` (shipped by sds-icons); `color/icon/primary` |

## Accessibility

Sourced from `research.md`.

- **WAI-ARIA pattern:** [Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)
- **Semantic element:** `<nav aria-label="...">` → `<ol role="list">` → `<li>` → `<a>`
- **Keyboard map:**

| Key       | Action                          |
| --------- | ------------------------------- |
| Tab       | Move focus to the next link     |
| Shift+Tab | Move focus to the previous link |
| Enter     | Follow the focused link         |

- **ARIA attributes:**
  - `aria-label` / `aria-labelledby` on `<nav>` — consumer-supplied via HTMLAttributes passthrough; required to distinguish from other nav landmarks on the page.
  - `aria-current="page"` on the last `<a>` — set automatically by the component.
  - `role="list"` on `<ol>` — restores list semantics in Safari when `list-style` is reset or `display: flex` is applied.

- **Focus management:** No focus trapping; breadcrumbs are static navigation. Inset focus ring (`outline-offset: -4px`, `border-radius: 4px`) avoids clashing with the bottom underline. Use `position: relative; z-index: 1` on `a:focus-visible` to prevent neighbour overlap clipping the outline.

- **Screen reader name:** `<nav>` accessible name from consumer-supplied `aria-label`; link names from their text content.

## Best-practice notes

Sourced from `research.md`.

- Use `<ol>` (ordered list), not `<ul>` — order conveys hierarchy. — [APG Breadcrumb](https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/)
- Do not include the role name in the `aria-label` value: `aria-label="Breadcrumb"` announces as "Breadcrumb, navigation". `aria-label="Breadcrumb navigation"` reads redundantly as "Breadcrumb navigation, navigation". — [modern-web-guidance](https://www.npmjs.com/package/modern-web-guidance)
- Separators are decorative; `CaretRight` ships `aria-hidden="true"` from sds-icons — no extra wrapper needed. — [modern-web-guidance](https://www.npmjs.com/package/modern-web-guidance)
- In `forced-colors: active`, restore borders and underline on `[aria-current="page"]` since backgrounds are removed. — [modern-web-guidance](https://www.npmjs.com/package/modern-web-guidance)
- Keep the current-page item as `<a aria-current="page">` for structural consistency and URL sharing. — [modern-web-guidance](https://www.npmjs.com/package/modern-web-guidance)
- Use `display: flex; flex-wrap: wrap; align-items: center; gap` on the `<ol>`. — [modern-web-guidance](https://www.npmjs.com/package/modern-web-guidance)
- Placement: always at the top of the page, before `<main>`. — [GOV.UK](https://design-system.service.gov.uk/components/breadcrumbs/)

## Prior-art observations

Sourced from `prior-art.md`.

- **Legacy `@sikt/sds-breadcrumbs` surface:**
  - `Breadcrumbs`: `aria-label` (required, `NonNullable<string>`), `children`, `className` — renders `<nav><ol>`.
  - `BreadcrumbItem`: `children`, `className` — renders `<li>`. Separators are CSS `::after { content: "/" }` only. No `size`, no responsive variant.
  - `aria-current="page"` on the current-page link is consumer-delegated in the legacy; SD3 sets it automatically on the last item.

- **Neighbouring SDS patterns:**
  - `SizeDensity = "standard" | "compact"` is already the shared type for two-tier density in Tag, Chip, Tabs, NavigationCard, Link — Figma's `Standard / Compact` maps directly.
  - SD3 nav landmarks (`Pagination`, `ProgressIndicator`) accept `aria-label` as an optional HTMLAttributes passthrough.
  - SD3 uses `data-size={size}` as the CSS hook for density variants (not BEM modifiers).
  - `asChild` (Radix Slot) is the established SD3 pattern for router-link polymorphism on link-like items — applies to `Breadcrumb.Item`.
  - SD3 uses `data-part="icon"` to wrap icon children inside composite components (Button.Icon, Link.Icon, Tag.Icon).

- **Divergences from Figma:**
  - **Separator rendering:** Figma uses SVG icons; legacy uses CSS `content: "/"`. Resolved: implement icons per Figma.
  - **Fixed first two levels:** Figma shows Home + Level 1 always rendered by the component. Resolved: fully consumer-controlled `children` for all items.

## Design tokens

### Figma-bound tokens

| Figma token                           | CSS property               | Applies to                                               |
| ------------------------------------- | -------------------------- | -------------------------------------------------------- |
| `color/text/primary`                  | `color`                    | Link text — Default state                                |
| `color/text/secondary`                | `color`                    | Link text — Current state                                |
| `color/text/primary-hover`            | `color`                    | Link text — Hover state                                  |
| `color/text/primary-pressed`          | `color`                    | Link text — Pressed state                                |
| `color/icon/primary`                  | `color` / `fill`           | CaretRight icon                                          |
| `border/primary-hover`                | underline / `border-color` | Underline — Hover state                                  |
| `border/primary-pressed`              | underline / `border-color` | Underline — Pressed state                                |
| `focus/border`                        | `outline-color`            | Focus ring on link atoms                                 |
| `space/component/050`                 | `gap`                      | Gap between icon and text within atom (~2px)             |
| `space/component/100`                 | `gap`                      | Gap between sibling breadcrumb items in container (~4px) |
| `typography/size/text/interaction-lg` | `font-size`                | Standard size atoms (18px)                               |
| `typography/size/text/interaction-md` | `font-size`                | Compact size atoms (16px)                                |
| `typography/weight/regular`           | `font-weight`              | All atoms                                                |

### Dimension-affecting asymmetries

| Property                                                | Variants that bind it                                   | Variants that DON'T    | Intent                                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------- |
| Underline position (`text-underline-offset` / `bottom`) | Default/Focus: 0 / −1px; Hover/Pressed: −0.5px / −1.5px | Current (no underline) | Thicker underline on interactive states shifts position slightly — intentional per design |
| Icon size                                               | Standard: 18×18                                         | Compact: 16×16         | Each density tier uses a matching pixel grid                                              |

## Reference screenshots

- ![Large/Medium screen](./screenshots/screen-large-medium.png)
- ![Atom states](./screenshots/atoms-all-states.png)

## Open questions & gaps

None — all open questions resolved. See **Decisions** section above.

## Documentation text (verbatim from Figma)

> Example
> Large / medium screen
> (shows: Hjemme › Nivå 1 › Nivå 2 › Nivå 3 › Nivå 4 › Denne siden)

> For desktop og tablet brukes "Large / Medium" variantene. For små mobilskjermer brukes "Small".

> Note: The `screen=Small` Figma variant (single back-link) is out of scope for the SD3 component — consumers implement that pattern themselves.
