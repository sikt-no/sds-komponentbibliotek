# Table — Prior-art observations

**Replaces:** @sikt/sds-table
**Captured:** 2026-11-23

## Legacy @sikt/sds-* surface

### @sikt/sds-table

Seven exports (`Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeader`, `TableCell`) at `packages/table/src/`. Each wraps a single native table element and forwards `HTMLAttributes` (no `ref`). Only `Table` itself adds structure of its own (wrapper `<div>` + `<caption>`).

| Prop                    | Required | Type (as declared)                                            | Notes                                                                                                                                                                                                                                |
| ----------------------- | -------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Table.caption`         | yes      | `ReactNode`                                                   | Always rendered inside `<caption>`; visually hidden with `ScreenReaderOnly` unless `showCaption`. Source: `packages/table/src/Table.tsx:9`.                                                                                          |
| `Table.showCaption`     | no       | `boolean`                                                     | Toggles visible vs. SR-only caption. Caption is forced caption-side `bottom`. Source: `packages/table/src/table.css:43`.                                                                                                             |
| `Table.wrapperProps`    | no       | `HTMLAttributes<HTMLDivElement> & { "data-testid"?: string }` | Lets the consumer attach attrs to the outer scroll wrapper. Source: `packages/table/src/Table.tsx:10`.                                                                                                                               |
| `Table.className`       | no       | `string`                                                      | Applied to the outer wrapper `.sds-table`. `...rest` goes on the `<table>`. Split surface — two targets, one class prop. Source: `packages/table/src/Table.tsx:22`.                                                                  |
| `TableHead.className`   | no       | `string`                                                      | Plain `<thead>` pass-through. Source: `packages/table/src/TableHead.tsx`.                                                                                                                                                            |
| `TableBody.className`   | no       | `string`                                                      | Plain `<tbody>` pass-through. Source: `packages/table/src/TableBody.tsx`.                                                                                                                                                            |
| `TableFoot.className`   | no       | `string`                                                      | Plain `<tfoot>` pass-through. Source: `packages/table/src/TableFoot.tsx`.                                                                                                                                                            |
| `TableRow.className`    | no       | `string`                                                      | Plain `<tr>` pass-through. Source: `packages/table/src/TableRow.tsx`.                                                                                                                                                                |
| `TableHeader.className` | no       | `string`                                                      | Plain `<th>` pass-through; `scope` comes from the underlying `ThHTMLAttributes` (used for `scope="row"` in the vertical-header story). Source: `packages/table/src/TableHeader.tsx`, `packages/table/stories/Table.stories.tsx:151`. |
| `TableCell["data-th"]`  | **yes**  | `string`                                                      | Required string; used as a `::before` label when the table collapses to card layout on viewports `< 720px`. Source: `packages/table/src/TableCell.tsx:6`, `packages/table/src/table.css:35`.                                         |
| `TableCell.className`   | no       | `string`                                                      | Plain `<td>` pass-through. Source: `packages/table/src/TableCell.tsx`.                                                                                                                                                               |

- Slots: `children` only (on every part). No named slots. The caption is driven by the `caption` prop, not a child.
- Behaviours not visible in figma.md:
  - **Responsive card-collapse under 720px.** `<thead>` is hidden; each `<td>` becomes a flex row that renders its `data-th` value as a leading label. Figma shows only fixed-width desktop tables. Source: `packages/table/src/table.css:11-40`.
  - **Visually hidden `<caption>` by default.** Captions are always rendered for a11y even when `showCaption={false}`, via `ScreenReaderOnly`. Figma has no caption affordance at all. Source: `packages/table/src/Table.tsx:24-30`.
  - **Horizontal scroll wrapper.** `.sds-table` is `overflow-x: auto`, so wide tables scroll on narrow viewports (above the 720px breakpoint). Figma shows no overflow guidance. Source: `packages/table/src/table.css:2`.
  - **Caption placed at the bottom.** `caption-side: bottom` + `order: 9999`. Figma does not depict captions; convention worth confirming. Source: `packages/table/src/table.css:43-49`.
  - **Footer styling.** `<tfoot>` cells reuse the overline/uppercase typography the header uses. Figma does not show a `<tfoot>` row anywhere. Source: `packages/table/src/table.css:69-77`.
  - **Overline/uppercase header type.** `<th>` and `[data-th]::before` render as uppercase overline tokens, not body-lg. Figma's `TableHeading` uses semibold body-lg mixed case. This is a clear visual regression target. Source: `packages/table/src/table.css:69-77`.

## Neighbouring SDS patterns

- SD3 emphasis/kind axis is consistently called `variant` (`Variant`, `VariantButton`, `StatusMessageVariant`, `List.variant`) — source: `packages/design-system/src/List/src/List.tsx:19`, `packages/design-system/src/Button/src/Button.tsx:36`, `packages/design-system/src/StatusMessage/src/StatusMessage.tsx:11`.
- Density axis uses `size: "standard" | "compact"` across every SD3 component that offers one (StatusMessage, Pagination, Chip, Tag, TagStatus, Details, NavigationCard, Link, Typography), and is centralised as the shared `SizeDensity` type — source: `packages/design-system/types/index.ts:25`, `packages/design-system/src/Chip/src/FilterChip.tsx:11`, `packages/design-system/src/Pagination/src/Pagination.tsx:69`.
- `data-size` on the root is the standard way density is reflected in the DOM; CSS keys off `[data-size="compact"]` — source: `packages/design-system/src/Pagination/src/Pagination.tsx:84`, `packages/design-system/src/StatusMessage/src/StatusMessage.tsx:72`.
- Multi-part components expose sub-parts as `Namespace.Part` — Card.Image, Card.Content, Fieldset.Legend/Description/Content/ValidationMessage, List.Unordered/Ordered/Description/Item/Term/Details, Pagination's dedicated internal parts. Both the Object-literal assignment (Card, List) and `Object.assign(Root, { … })` (Fieldset) are in active use — source: `packages/design-system/src/Card/src/Card.tsx:42-43`, `packages/design-system/src/List/src/List.tsx:81-88`, `packages/design-system/src/Fieldset/src/Fieldset.tsx:59`.
- Sub-parts commonly carry `data-part="…"` instead of their own class — source: `packages/design-system/src/Card/src/Card.tsx:18-24`, `packages/design-system/src/List/src/List.tsx:52-64`.
- i18n follows the Pagination recipe: `locale | labels` union prop, nb (Norwegian bokmål) default, `resolveI18n()` helper — source: `packages/design-system/src/Pagination/src/Pagination.tsx:13-46`.
- No SD3 component currently exposes a sortable or interactive header; Table would be the first to need a per-column sort affordance — searched `packages/design-system/src/**` for `aria-sort`/`sort` and found zero references.
- No SD3 component currently exposes an `alignment` or `align` axis; Table's left/right cell alignment would set precedent — searched `packages/design-system/src/**` for `data-align*`/`alignment` and found only CSS-reset comments.

## Shared types already in place

- `SizeDensity` (`"standard" | "compact"`) in `packages/design-system/types/index.ts` — directly covers the Figma `size` axis on both `TableHeading` and `TableContent`.

## Divergences from Figma

- **Two atomic components vs. one component family**
  - Figma: ships `TableHeading` and `TableContent` as the only published components; the full `<table>` layout lives in frame-level examples (sorting, selection, sticky header, zebra, bottom border).
  - SDS convention: multi-part structural components expose a namespaced family (`Card.Image`, `Fieldset.Legend`, `List.Unordered`, `Pagination.*`); the legacy `@sikt/sds-table` already exposes seven parts (`Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeader`, `TableCell`).
  - Sources: `packages/design-system/src/Card/src/Card.tsx`, `packages/design-system/src/List/src/List.tsx`, `packages/design-system/src/Pagination/src/Pagination.tsx`, `packages/table/index.ts`.
  - Note: SDS has no precedent for shipping just header/cell atoms without a `Table` wrapper; confirm which parts of the composite layer (wrapper, head/body/foot/row grouping, caption, scroll wrapper, responsive collapse) ship in v1.

- **Density values match; axis name matches**
  - Figma: `size: Standard | Compact` on both components.
  - SDS convention: `size: "standard" | "compact"` via shared `SizeDensity`.
  - Sources: `packages/design-system/types/index.ts:25`, `packages/design-system/src/StatusMessage/src/StatusMessage.tsx:12`.
  - Note: no divergence — direct alignment. Flagged here only to confirm reuse of `SizeDensity`.

- **Cell alignment axis**
  - Figma: `TableHeading.alignment: Left | Right`; `TableContent.variant: Left aligned | Right aligned | Placeholder`.
  - SDS convention: no existing alignment axis anywhere. Variant values are typically kebab-case single words (`"primary-subtle"`, `"critical"`, `"unordered"`), not display-cased multi-word strings (`"Left aligned"`).
  - Sources: `packages/design-system/types/index.ts:12-22`, `packages/design-system/src/List/src/List.tsx:19`.
  - Note: three decisions for the designer — (1) is `alignment` the right axis name (vs. `align`, or native `th`/`td` `align`/`style` text-align)? (2) do the header and cell components share one axis name, or keep header/cell distinct? (3) do values follow SDS kebab-case (`"left"`/`"right"`) once code-shaped?

- **Mixing an alignment axis with a "placeholder" bucket**
  - Figma: `TableContent.variant` conflates alignment (`Left aligned`, `Right aligned`) with slot-based content (`Placeholder`).
  - SDS convention: `variant` is reserved for emphasis/kind (Button primary/secondary/tertiary, StatusMessage critical/warning/success, List unordered/ordered/description) — not a mix of "where the text sits" and "what the content is".
  - Sources: `packages/design-system/src/Button/src/Button.tsx:36`, `packages/design-system/src/StatusMessage/src/StatusMessage.tsx:11`, `packages/design-system/src/List/src/List.tsx:19`.
  - Note: confirm with the designer whether `Placeholder` is really a distinct cell kind or just "a cell whose content isn't text" (in which case the alignment axis stands on its own and content-vs-text falls out of the `children` slot).

- **Sort direction states**
  - Figma: single double-chevron sort glyph; no `aria-sort`/ascending/descending/none variants drawn.
  - SDS convention: no existing sortable-header pattern anywhere.
  - Sources: searched `packages/design-system/src/**` — zero results for `aria-sort`/`sort`.
  - Note: Table would be the first SDS component to express sort state; designers need to supply the per-direction icons (or confirm consumer icon swap) before the sort story can be built.

- **Row-level and selection states**
  - Figma: examples show a checkbox column and a CTA column but no hover, focus-within, selected, or disabled row styling.
  - SDS convention: interactive rows (hover/selected/disabled) would be new territory; only Card has a comparable "whole surface interactive" treatment and it is per-card, not per-row.
  - Sources: `packages/design-system/src/Card/src/card.css` (hover/focus patterns on single surfaces).
  - Note: if row selection is in scope, surface it in SPEC — Figma says nothing.

- **Caption**
  - Figma: no caption drawn.
  - SDS convention (legacy): caption is **required** and auto-wrapped in `ScreenReaderOnly` when hidden; the SD3 Fieldset also centres accessible description/validation around a canonical `baseId`.
  - Sources: `packages/table/src/Table.tsx:9,24-30`, `packages/design-system/src/Fieldset/src/Fieldset.tsx:30-35`.
  - Note: confirm whether SD3 Table should keep the "caption is always rendered, possibly SR-only" contract (a11y win, consumer surprise) or make it opt-in.

- **Responsive card-collapse**
  - Figma: fixed 240/281/134-px columns; no narrow-viewport behaviour drawn.
  - SDS convention (legacy): `<720px` collapses each row into a card with `data-th` labels (requires the `data-th` string on every cell).
  - Sources: `packages/table/src/table.css:11-40`, `packages/table/src/TableCell.tsx:6`.
  - Note: biggest unspoken contract carried by the legacy API. Confirm whether SD3 keeps it, drops it (leaving overflow-scroll only), or defers it to the consumer.

- **Zebra, header-border, sticky-header**
  - Figma: present in example frames only, bound to tokens, not captured as component variants.
  - SDS convention: variant booleans / `data-*` attributes are the usual home for this kind of composition-level styling (Card direction, Fieldset size, Pagination size).
  - Sources: see figma.md "Follow-ups" and designer sticky "Vil man ha zebra striper? Border?".
  - Note: designer sticky explicitly flags this as unresolved. SPEC should land default-on vs. opt-in before building.

## Open questions

Blocking — resolve before SPEC.md is considered done.

- **API scope.** Does v1 ship atoms (`TableHeading`/`TableContent` equivalents) only, or a full namespaced `Table.*` family that mirrors the semantic `<table>` tree (`Table`, `Table.Head`, `Table.Body`, `Table.Foot`, `Table.Row`, `Table.HeaderCell`, `Table.Cell`)? Figma hasn't drawn the composite; legacy ships the full family.
- **Alignment axis.** Confirm the axis name (`alignment`, `align`, or deferred to native `style`/CSS), whether it's shared across header and cell, and whether SDS-style kebab-case values (`"left"`/`"right"`) replace Figma's display-cased `Left aligned`/`Right aligned`. See "Divergences".
- **`variant` semantics on TableContent.** Confirm whether `Placeholder` is a genuine variant or an artefact of Figma having no slot primitive. If it collapses into "cell with arbitrary children", `variant` can drop entirely and `alignment` becomes the only axis.
- **Sort direction & icon.** Figma ships a single unsorted glyph. Confirm whether sortable headers are in v1 scope, and if so, which icons represent asc/desc/none (and whether consumers swap them).
- **Responsive collapse.** Legacy required `data-th` on every `<td>` to drive a `<720px` card view. Keep, drop, or require consumers to wire this?
- **Caption contract.** Keep legacy's "always render, SR-only by default" rule, or make caption fully opt-in?
- **Row selection / hover.** Not drawn in Figma. Confirm whether v1 ships any row-level interaction state (hover highlight, selected row, disabled row), or defers it.
- **Zebra striping + header bottom-border default.** Designer's own sticky says this is undecided. SPEC can't settle `data-zebra`/CSS defaults until it's answered.
- **`size` cascade.** Legacy had no density axis. In SD3 the pattern is to set `size` on the root and cascade via context/CSS to children (Fieldset, Pagination, ToggleGroup). Confirm whether Table size is per-cell (Figma's current shape) or set once on the root.

## Follow-ups

Non-blocking.

- Legacy exposes a dual target (`wrapperProps` for the scroll wrapper, `...rest` for the `<table>`). Decide whether SD3 keeps that split or forwards rest-props to only one target (consistent with Card/Pagination which have one surface).
- Sticky-header example binds `color/surface/default-1` on the header row — one-off token not used by the non-sticky row-heading example. Capture if stickiness becomes a variant.
- Legacy caption is forced `caption-side: bottom`. Confirm this is still the SDS stance before porting.
- `TableContent` Placeholder swallows the `cellText` secondary-text affordance; worth confirming whether Placeholder can ever carry secondary helper text.
- Consider whether an internal `TableContext` (mirroring `FieldsetContext`/`PaginationContext`) should cascade `size` and selection-mode to child cells, or whether each cell takes its own `size` prop (matching Figma's current shape).
- Designer's second sticky ("Gjøre eksemplene til komponenter?") — once API lands, loop back and ask them to promote example frames to real Figma components so future extractions catch zebra/sticky/selection as variants rather than compositions.
