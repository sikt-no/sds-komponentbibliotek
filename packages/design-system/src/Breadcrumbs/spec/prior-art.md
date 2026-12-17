# Breadcrumb — Prior-art observations

**Replaces:** `@sikt/sds-breadcrumbs`
**Captured:** 2026-12-14

## Legacy @sikt/sds-* surface

### @sikt/sds-breadcrumbs

Two components are exported: `Breadcrumbs` (the `<nav>` container) and `BreadcrumbItem` (the `<li>` wrapper).

#### `Breadcrumbs`

| Prop         | Required | Type (as declared)    | Notes                                              |
| ------------ | -------- | --------------------- | -------------------------------------------------- |
| `aria-label` | Yes      | `NonNullable<string>` | Unique nav landmark label for assistive technology |
| `children`   | No       | `ReactNode`           | Expects `BreadcrumbItem` children                  |
| `className`  | No       | `string`              | Passthrough                                        |

- Slots: `children` only (generic); consumers place `BreadcrumbItem` elements inside.
- Renders: `<nav class="sds-breadcrumbs"><ol class="sds-breadcrumbs__list">`.

#### `BreadcrumbItem`

| Prop        | Required | Type (as declared) | Notes                                                                                |
| ----------- | -------- | ------------------ | ------------------------------------------------------------------------------------ |
| `children`  | No       | `ReactNode`        | Typically an `<a>` or `Link` for navigable items, or plain text for the current page |
| `className` | No       | `string`           | Passthrough                                                                          |

- Slots: `children` only.
- Renders: `<li class="sds-breadcrumbs-item">`.

Behaviours not in figma.md:

- Separators are CSS-only: `::after { content: "/" }` on every `:not(:last-child)` item. No icon — a forward slash character with `margin-left`. Figma uses `CaretRight` SVG icons; the implementation approach differs.
- No `size` prop. No responsive/small-screen mode. Figma defines two layout variants (`Large / Medium` and `Small`) neither of which the legacy component models.
- `aria-current="page"` on the current-page link is the consumer's responsibility (shown in README markup example). The component does not enforce or inject it.
- Uses `@sikt/sds-core` Link component (`Link icon={} iconVariant="left"`) in Storybook examples — icon support is delegated entirely to the consumer via any link element.

Sources: `packages/breadcrumbs/src/Breadcrumbs.tsx`, `packages/breadcrumbs/src/BreadcrumbItem.tsx`, `packages/breadcrumbs/src/breadcrumbs.css`, `packages/breadcrumbs/stories/Breadcrumbs.stories.tsx`, `packages/breadcrumbs/README.md`.

## Neighbouring SDS patterns

- SD3 consistently names the density axis `size?: SizeDensity` where `SizeDensity = "standard" | "compact"` — seen in Tag, Chip, Tabs, NavigationCard, Link. Figma's `size` axis with values `Standard` / `Compact` maps directly onto this shared type. — sources: `packages/design-system/src/Tag/src/Tag.tsx`, `packages/design-system/src/Chip/src/FilterChip.tsx`, `packages/design-system/src/Tabs/src/Tabs.tsx`, `packages/design-system/src/NavigationCard/src/NavigationCard.tsx`, `packages/design-system/src/Typography/src/Link/Link.tsx`
- SD3 nav-landmark components (`Pagination`, `ProgressIndicator`) require `aria-label` via HTMLAttributes passthrough rather than a typed required prop — the SD3 pattern departs from the legacy `"aria-label": NonNullable<string>` required prop convention. — sources: `packages/design-system/src/Pagination/src/Pagination.tsx`, `packages/design-system/src/ProgressIndicator/src/ProgressIndicator.tsx`
- SD3 uses `aria-current="page"` on the active pagination button internally (Pagination) and `aria-current="step"` in ProgressIndicator — breadcrumb's current-page item should follow the same pattern (`aria-current="page"`), possibly set by the component rather than delegated to consumers as in the legacy. — source: `packages/design-system/src/Pagination/src/Pagination.tsx`
- SD3 applies `asChild` (Radix Slot) for router-link polymorphism on link-like components: Link, NavigationCard, Footer.Link, Surface, ProgressIndicatorStep. This is the established SD3 pattern for breadcrumb items that need to work with Next.js / React Router `<Link>`. — sources: `packages/design-system/src/Typography/src/Link/Link.tsx`, `packages/design-system/src/NavigationCard/src/NavigationCard.tsx`, `packages/design-system/src/ProgressIndicator/src/ProgressIndicatorStep.tsx`
- SD3's `Pagination` and `ProgressIndicator` both use `<nav>` as the landmark element, confirming `<nav aria-label="...">` for breadcrumb is consistent with the library. — sources: `packages/design-system/src/Pagination/src/Pagination.tsx`
- SD3 uses `data-size={size}` as the CSS hook for density variants (not BEM modifiers) — consistent across Button, Tag, Chip, Tabs, NavigationCard. — source: `packages/design-system/src/Tag/src/Tag.tsx`
- SD3 uses `data-part="icon"` to wrap icon children inside composite components (Button.Icon, Link.Icon, Tag.Icon). The same convention would apply to any icon wrappers inside breadcrumb atoms. — sources: `packages/design-system/src/Button/src/Button.tsx`, `packages/design-system/src/Typography/src/Link/Link.tsx`
- SD3 i18n pattern (established in Pagination): a `locale | labels` union prop (`PaginationLocale | PaginationI18n`), a locale lookup table, and a `resolveI18n` helper that falls back to Norwegian bokmål. The back-link label ("Tilbake") on `screen=Small` will need the same treatment. — source: `packages/design-system/src/Pagination/src/Pagination.tsx`
- ProgressIndicator is the only SD3 component with three `size` tiers (`compact | standard | expanded`) — all other components use the shared `SizeDensity` two-tier. Breadcrumb's two-tier (`Standard | Compact`) fits the existing norm and should reuse `SizeDensity`. — source: `packages/design-system/src/ProgressIndicator/src/ProgressIndicator.tsx`

## Shared types already in place

- `SizeDensity` in `packages/design-system/types/index.ts` — covers the `size` axis (`"standard" | "compact"`); Figma's `Standard` / `Compact` values map directly (lowercase at runtime).

## Divergences from Figma

- **Separator rendering**
  - Figma: `CaretRight` SVG icon between each item; `ArrowLeft` icon prefixing the small-screen back link.
  - SDS convention (legacy): CSS `::after { content: "/" }` — no SVG, no icon component.
  - Sources: `packages/breadcrumbs/src/breadcrumbs.css`
  - Note: Figma is explicit; the SD3 implementation will need to decide whether to include `CaretRight` / `ArrowLeft` as internal rendered icons (consistent with Figma) or return to CSS separators (simpler but invisible to figma-impl review).

- **screen axis naming**
  - Figma: `screen` with values `"Large / Medium"` and `"Small"` (spaced, mixed-case).
  - SDS convention: prop values are always lowercase kebab-case English with no spaces (e.g. `"standard"`, `"compact"`, `"primary"`). The value `"Large / Medium"` cannot be used as a TypeScript union member as-is.
  - Sources: `packages/design-system/types/index.ts`, `packages/design-system/src/Tag/src/Tag.tsx`
  - Note: Likely renames to something like `variant: "full" | "compact-nav"` or separate boolean `compact`, or `layout: "default" | "small"`. Confirm rename with designer.

- **Fixed first two levels in Figma**
  - Figma: Home and Level 1 are always rendered by the component itself; only intermediate items fill the slot.
  - SDS convention (legacy): all items are consumer-controlled via `children`; no items are fixed/hardcoded.
  - Sources: `packages/breadcrumbs/src/Breadcrumbs.tsx`, figma.md `## Internal composition`
  - Note: The figma.md open question flags this — the SD3 API will likely expose all items via `children`, making the slot structure a Figma concern only.

- **`aria-label` required vs optional**
  - Figma: does not model this.
  - Legacy: `"aria-label": NonNullable<string>` is a required typed prop on `Breadcrumbs`.
  - SD3 convention: nav landmark components (`Pagination`, `ProgressIndicator`) accept `aria-label` as an optional HTMLAttributes passthrough — consumers may also use `aria-labelledby`.
  - Sources: `packages/breadcrumbs/src/Breadcrumbs.tsx`, `packages/design-system/src/Pagination/src/Pagination.tsx`
  - Note: SD3 convention for `<nav>` elements is passthrough; requiring it via type intersection (`AriaLabelOrAriaLabelledby`) is a possible hardening step.

## Open questions

- **`screen` axis → React prop name and value shape**: `"Large / Medium"` is not a valid TypeScript string literal as-is. What should the SD3 prop be called, and what are the values? Candidates: `layout: "default" | "compact"`, `variant: "full" | "back"`, or a boolean `backOnly`. Requires designer confirmation before the API can be specced.
- **Consumer-controlled vs component-managed item list**: Figma always renders Home + Level 1 internally. Should SD3 keep all items consumer-controlled via `children` (legacy pattern), or mirror Figma's fixed-prefix structure? This directly affects whether a compound sub-component (e.g. `Breadcrumb.Item`) is needed.
- **`aria-current="page"` injection**: Should the component automatically set `aria-current="page"` on the last item (current page), or leave it to consumers as the legacy does? SD3's Pagination sets it internally — confirm whether Breadcrumb should follow that pattern.

## Follow-ups

- Legacy `@sikt/sds-breadcrumbs` delegates all separator rendering to CSS `content: "/"`. If SD3 adopts Figma's icon-based separators, the CSS separator approach is effectively retired — worth noting in the migration guide.
- The legacy package has no `size` prop; the SD3 component will introduce `size?: SizeDensity` as a net-new prop for consumers migrating from `@sikt/sds-breadcrumbs`.
- The small-screen back-link label ("Tilbake") will need the standard SD3 i18n treatment (`locale | labels` union) — same shape as Pagination's `PaginationLocale | PaginationI18n`. Worth aligning the type name pattern at that point (e.g. `BreadcrumbLocale | BreadcrumbI18n`).
- No `disabled` state in Figma for breadcrumb items — legacy also has none. No action needed, but document explicitly in SPEC that disabled items are out of scope for v1.
