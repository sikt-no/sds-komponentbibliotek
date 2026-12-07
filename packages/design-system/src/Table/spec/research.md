# Table — Best practices

**Component category:** Static data table (WAI-ARIA `table` pattern) with optional sortable column headers, row selection via embedded checkboxes, sticky header, and responsive horizontal overflow.
**Captured:** 2026-11-23

## WAI-ARIA Authoring Practices

- **Pattern:** Table — https://www.w3.org/WAI/ARIA/apg/patterns/table/
- **Roles:** `table`, `row`, `rowgroup`, `columnheader`, `rowheader`, `cell`. Native `<table>`, `<tr>`, `<thead>`/`<tbody>`, `<th scope="col">`, `<th scope="row">`, `<td>` supply all of these implicitly — APG says: _"authors are strongly encouraged to use a native HTML `table` element whenever possible."_ Do not add explicit roles on native elements.
- **Keyboard:**

| Key                          | Action                                                                                                                                                                                             |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (none)                       | Static tables carry no table-level keyboard requirements. Each interactive widget inside a cell (sort button, row checkbox, link, input, CTA) is an independent tab stop and handles its own keys. |
| Tab                          | Moves between embedded interactive widgets in DOM order.                                                                                                                                           |
| Enter / Space on sort button | Toggles sort direction on that column (from `<button>` default semantics).                                                                                                                         |
| Space on row checkbox        | Toggles row selection (from `<input type="checkbox">` default semantics).                                                                                                                          |

- **ARIA attributes:**

| Attribute                         | On element                                        | Value / state                                                                                                                                                                       |
| --------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aria-labelledby`                 | `<table>` (or the scroll-wrapper `role="region"`) | References the `<caption>` id when caption is visible, or a heading id above the table.                                                                                             |
| `aria-label`                      | `<table>` or scroll-wrapper                       | Only when no visible labelling element exists.                                                                                                                                      |
| `aria-describedby`                | `<table>`                                         | References a helper paragraph if the caption cannot fit all the context.                                                                                                            |
| `aria-sort`                       | `<th scope="col">` of the currently sorted column | `"ascending"` or `"descending"`. Set on exactly one header at a time. Do not use `"none"`; omit the attribute on unsorted columns. Do not put `aria-sort` on the inner sort button. |
| `aria-rowcount` / `aria-colcount` | `<table>`                                         | Only when rows/columns are hidden (virtualised, paginated). Not needed for the Figma examples.                                                                                      |
| `aria-colspan` / `aria-rowspan`   | `<td>`/`<th>`                                     | Only if the cell spans; native `colspan`/`rowspan` attributes suffice.                                                                                                              |

- **Name computation:** `<caption>` is the preferred accessible name source (it is both visible and read by AT). `aria-labelledby` wins over `aria-label` when both are set. If the wrapping scroll region needs its own name, point it at the caption via `aria-labelledby` so caption and region share one source of truth.

## Inclusive Components notes

- Use `<th scope="col">` on column headers and, when meaningful, `<th scope="row">` on a first-column row heading — _"Using column headers in this way is not just to be 'semantically correct'. There is a manifest effect on screen reader behavior."_ https://inclusive-components.design/data-tables/
- Prefer `<caption>` over a hidden heading; captions are _"both visible and screen reader accessible."_ A visible `<h2>` placed inside the `<caption>` is acceptable.
- For wide tables, let the parent container scroll with `overflow-x: auto` and make it keyboard-focusable with `tabindex="0"` so keyboard-only users can pan it. Label the scroll wrapper with `role="region"` + `aria-labelledby` so AT announces it as a landmark.
- Zebra striping is endorsed as a scanning aid, not a decoration: _"alternating row colors for a 'zebra' effect"_ — which backs up adopting the Figma example's `color/interaction/neutral/default` odd-row background as default.
- Sort controls: _"Use `<th role="columnheader" aria-sort="ascending">` to communicate sort state"_; supply the sort glyph as a scalable SVG using `currentColor` so forced-colors mode still shows it.
- When viewport is extremely narrow, Inclusive Components suggests collapsing to a definition-list layout rather than horizontally compressing — a `@container` branch should be an option but only if designers sign off, because _"it's not really the same table if the columns and rows collapse on top of one another."_

## Modern web platform notes

- `modern-web-guidance:responsive-table` — Wrap the table in `.table-wrapper` with `overflow: auto`, `container-type: inline-size`, `tabindex="0"`, `role="region"`, and `aria-labelledby` pointing at the `<caption>` id. Use `@container (width < …)` instead of `@media` so the table adapts to its own container (dashboard column, modal, sidebar).
- Sticky header via `position: sticky; inset-block-start: 0;` on `<thead>` (or on each `<th>` depending on `border-collapse` behaviour). _"Avoid `border-collapse: collapse` with sticky positioning (breaks header separation). Use `border-spacing: 0` instead."_ The Figma design uses full-width horizontal borders between rows, so we need `border-collapse: separate; border-spacing: 0;` plus per-cell `border-bottom` to get both effects.
- Sticky headers need an opaque `background` on the `<th>` — otherwise rows show through during scroll. The Figma sticky example already binds `color/surface/default-1` for this reason.
- `modern-web-guidance:sortable-table` — Mandatory pattern for the sort affordance:
  - Put a `<button type="button">` inside each sortable `<th scope="col">`. **Do not** make the `<th>` clickable, use `<a>`, or `role="button"`.
  - Only the currently sorted header carries `aria-sort="ascending"|"descending"`. Do not set `aria-sort="none"` on others; remove the attribute.
  - Keep the button label as the column name. Let `aria-sort` convey state — _"DO NOT change the button's label to describe the action ('Sort ascending')."_
  - Drive the sort-icon appearance from `th[aria-sort]` in CSS, not JS class toggles.
  - Expose the column data type declaratively (`data-type="number|text|date"`) and compare with `Intl.Collator({ numeric: true, sensitivity: 'base' })` for text, numeric compare for numbers/dates.
  - When reordering rows, move existing `<tr>` nodes (ideally via `node.moveBefore(row, null)`), do **not** rebuild `<tbody>` with `innerHTML` — that destroys focus, embedded state (e.g. checkbox selection), and view transitions.
  - Announce sort changes with a single `role="status"` live region ("Sorted by Name, ascending, 24 rows"). Never put `aria-live` on the table itself.
- Prefer `table-layout: fixed` + explicit column widths when columns must stay aligned across sticky rows and horizontal scroll. The Figma design uses fixed column widths (240/281/134 etc.) — `fixed` layout is a natural fit.
- CSS Nesting + `@container` means we can colocate the responsive branch inside `.sd3-table` without media-query gymnastics.
- Use `scroll-padding-inline-start` on the scroll wrapper equal to the sticky row-header width if a row-header column (`<th scope="row">`) is also sticky — so arrow-key / Tab scrolling into cells doesn't land under the sticky column.

## MDN — browser-native behaviour

- `<table>` has implicit role `table`; `<tr>` → `row`; `<thead>`/`<tbody>`/`<tfoot>` → `rowgroup`; `<th>` → `columnheader` or `rowheader` depending on `scope`; `<td>` → `cell`. No ARIA needed on well-structured tables. — https://developer.mozilla.org/en-US/docs/Web/HTML/Element/table
- `<caption>` is natively used as the table's accessible name/description — one of the few elements where the browser does name computation for you. No `aria-label` is needed when a caption is present. — https://developer.mozilla.org/en-US/docs/Web/HTML/Element/caption
- `scope="col" | "row" | "colgroup" | "rowgroup"` establishes header-to-cell programmatic associations natively; `headers=""` + `id=""` is only needed for tables too complex for `scope` (multiple header rows, split headers). The Figma design is scope-sufficient.
- Tables are **not** keyboard-focusable by default; only interactive descendants (buttons, inputs, links) take focus. The scroll wrapper gets `tabindex="0"` so keyboard users can pan horizontally — this is a platform requirement, not a nicety.
- `<input type="checkbox">` already handles Space to toggle, `required`, `indeterminate` (via JS), and focus ring. The Figma checkbox selection example should use our existing SD3 Checkbox component; no custom key handling.
- `position: sticky` on `<thead>` works but _"avoid `border-collapse: collapse` with sticky positioning"_ — MDN echoes the modern-web-guidance note; use `border-collapse: separate; border-spacing: 0;` with per-cell borders.
- Complex tables (merged cells via `colspan`/`rowspan`) are explicitly flagged: _"Assistive technologies such as screen readers may have difficulty parsing tables that are so complex that header cells can't be associated in a strictly horizontal or vertical way."_ Figma shows no merged cells — do not design for them in v1.

## GOV.UK Design System notes

- **When to use / when not to use:** _"Use the table component to let users compare information in rows and columns."_ _"Never use the table component to layout content on a page."_ — https://design-system.service.gov.uk/components/table/
- **Markup:** Native `<table>` with `<caption>` as the accessible name, `<thead>` + `<th scope="col">` for column headers, `<tbody>` with `<th scope="row">` on the first cell when a row has a natural heading (matches the Figma row-heading example).
- **Numeric columns:** _"When comparing columns of numbers, align the numbers to the right in table cells."_ This is exactly the Figma `alignment=Right` variant on both `TableHeading` and `TableContent`. Right-align should be driven by column-type intent (numbers, currency, dates), not styling preference.
- **Caption:** Required for the accessible name; GOV.UK treats it like a heading and offers four visual size modifiers. SD3 can expose a prop like `caption` and let the consumer pass a visible or visually-hidden string.
- **Responsive:** GOV.UK does not document a sort/select interaction and recommends shrinking text (`govuk-table--small-text-until-tablet`) over collapsing to cards — a pragmatic middle ground when horizontal scroll isn't acceptable.
- **Content / copy:** No sort-direction wording prescribed by GOV.UK; adopt our own i18n keys (`sortAscending`, `sortDescending`, `selectRow`, `selectAllRows`) via the SD3 `locale | labels` pattern.
- **Research findings:** None cited on the Table page itself. No evidence for or against zebra striping from GOV.UK — defer to Inclusive Components + designer intent.

## Focus management

- Focus ring: `:focus-visible` outline on every interactive descendant — sort button, row checkbox, cell button, cell input, header "select all" checkbox. Do not restyle focus outlines per cell; inherit from the globally defined SD3 focus ring on `<button>` and form controls.
- Trapping: Not applicable. A table is not an overlay; nothing is trapped.
- Scroll wrapper is itself focusable (`tabindex="0"`) so keyboard-only users can pan the horizontal overflow. It should carry the SD3 `:focus-visible` outline too.
- After a sort toggle, keep focus on the header button that was activated. After row selection, keep focus on the checkbox. Do not scroll the table or move focus.

## Conflicts between sources

- **Responsive strategy (card-stack vs. horizontal scroll vs. shrink-text).** Inclusive Components leans toward collapsing to definition-list cards; GOV.UK leans toward shrinking text and keeping the table shape; modern-web-guidance provides both options but defaults to the scroll wrapper. Lean: horizontal scroll wrapper by default (keeps the table shape, matches the Figma design's fixed column widths), with a documented `@container` escape hatch if designers later want a card view. The Figma file has not drawn either narrow-screen treatment, so start minimal.
- **Zebra striping.** Inclusive Components endorses it; GOV.UK doesn't mention it; MDN/APG are silent. Figma shows it in every example but the designer sticky asks _"Vil man ha zebra striper?"_ — the decision is open on the design side. Lean: implement as the default (Figma examples are consistent), but gate behind a boolean prop or data-attribute so it can be disabled without CSS override.

## Open questions

- **Scope of the composite API.** Figma ships only the two cell atoms. SPEC.md must settle whether v1 ships (a) just atomic `<Table.Header>` / `<Table.Cell>` subcomponents that wrap `<th>`/`<td>`, (b) a prop-driven `<Table columns rows />` component that owns sort/selection state, or (c) both — compound children for layout, with optional hooks for sort/selection. Designer sticky _"Gjøre eksemplene til komponenter?"_ implies the Figma side hasn't landed this either.
- **Sort icon states.** Figma ships only the unsorted double-chevron. If the component supports sorting, we need visuals for `aria-sort="ascending"` and `aria-sort="descending"` (typically a single arrow pointing the active direction) and for the unsorted-but-sortable state on non-active columns. Confirm with designers before building.
- **Row selection UX.** Figma shows a checkbox column but no selected-row background. If selection changes row styling, designers need to supply the `selected` background token (likely `color/interaction/primary/subtle` or similar) and the hover/selected composite states.
- **Row hover state.** Not drawn in Figma. If row hover is intended (common on sortable/selectable tables), token binding is missing.
- **Sticky-header example bakes in a different row background.** The sticky-header example uses `color/surface/default-1` on the header row, the row-heading example doesn't. Is stickiness itself the trigger (fine — the background covers rows scrolling underneath), or a one-off decoration? Assume stickiness → opaque background.

## Follow-ups

- Column resizing, drag-reorder, virtualisation, and server-driven pagination are all out of scope for the Figma v1 extraction; park until there is a real consumer.
- Consider shipping a `useSortableTable()` hook alongside the component so the sort logic (Intl.Collator, data-type dispatch, stable sort) is reusable without consumers re-implementing it per table.
- When `moveBefore()` + element-scoped view transitions reach Baseline (both Limited availability as of 2026-11), revisit the row-reorder animation — low priority, nice to have.
- If selectable tables land, consider a `TableToolbar` surface (bulk-action bar) — out of scope for now but the Placeholder slot already accommodates row checkboxes, so the primitive is there.
- Document in sd3-builder guidance that `border-collapse: collapse` is incompatible with sticky headers; mandate `border-collapse: separate; border-spacing: 0;` with per-cell `border-bottom`.
