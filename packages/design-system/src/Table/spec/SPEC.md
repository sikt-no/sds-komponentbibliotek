# Table — Spec

**Figma:** [SDS Komponenter · Table](https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=13123-21234&p=f&m=dev)
**Component folder:** `packages/design-system/src/Table/`
**Replaces:** `@sikt/sds-table`
**Last synced:** 2026-11-23
**Sources:** `./figma.md`, `./research.md`, `./prior-art.md`
**Follow-ups:** `./followups.md`

> This spec describes **what Figma plans + what best-practice sources prescribe**, plus the user-ratified resolutions of the open questions those sources raised. It does not propose props, types, or CSS — those are the implementation step's call, with one exception: the DOM contracts captured under "Resolved tradeoffs" (caption required, conditional scroll focusability, size via context) are binding on the builder.

## Resolved tradeoffs

- **API scope — atoms vs. family**
  - Figma: ships two cell atoms (`TableHeading`, `TableContent`) and only draws the composite as example frames.
  - Research: static-table APG pattern can be satisfied with native `<table>` + `<thead>`/`<tbody>`/`<tr>` written by the consumer; no composite primitive required.
  - Prior art: legacy `@sikt/sds-table` exposes a seven-part family wrapping every structural element.
  - Spec: ship **atoms-only** — a thin `Table` root (scroll wrapper + `<caption>` + size context) plus the two cell components. Consumer writes `<thead>`/`<tbody>`/`<tr>` directly; no `Table.Head`/`Table.Body`/`Table.Row` wrappers.
  - Reason: Figma scope = atoms; native grouping elements carry their own ARIA roles; avoids re-implementing legacy's parallel grouping tree.

- **Alignment axis**
  - Figma: `TableHeading.alignment: Left | Right`; `TableContent.variant: Left aligned | Right aligned | Placeholder`.
  - Research: numeric columns right-aligned (GOV.UK); otherwise a semantic concern driven by column type.
  - Prior art: no existing `align`/`alignment` axis anywhere in SD3; `variant` is reserved for emphasis/kind.
  - Spec: expose `align="left" | "right"` on **both** cell components. Default `"left"`.
  - Reason: single axis name across header and cell; kebab-case values follow SD3 convention; frees `variant` for its canonical use.

- **`TableContent.variant` — Placeholder is not a variant**
  - Figma: `Placeholder` sits alongside the alignment values on the same axis.
  - Research: cell content kind (text vs. checkbox vs. input vs. CTA) is a slot concern, not a variant concern.
  - Prior art: SD3 `variant` is emphasis/kind only; conflating alignment + content bucket breaks convention.
  - Spec: drop `variant` from `TableContent` in code. Alignment is the only axis. Arbitrary content (checkbox, input, CTA, link) is carried by the `children` slot; `cellLabel`/`cellText` remain available for the text-content case.
  - Reason: slot-based content doesn't need a variant discriminator.

- **Sort direction & icons**
  - Figma: single unsorted double-chevron glyph; no asc/desc variants drawn.
  - Research: sort state is conveyed by `aria-sort` on the active `<th>`; glyph is purely visual reinforcement.
  - Prior art: no existing sortable-header pattern in SD3; `@sikt/sds-icons` ships `SortAscending` and `SortDescending`, **no neutral sort glyph**.
  - Spec: use `@sikt/sds-icons` `SortAscending` (`aria-sort="ascending"`) and `SortDescending` (`aria-sort="descending"`). The sortable-but-unsorted state is an unresolved gap — see "Open questions & gaps".
  - Reason: icons exist for the two active states; builder picks the unsorted treatment.

- **Responsive collapse (card-stack / shrink-text / overflow)**
  - Figma: fixed-width columns, no narrow-viewport treatment drawn.
  - Research: Inclusive Components leans card-stack, GOV.UK leans shrink-text, modern-web-guidance defaults to horizontal scroll wrapper.
  - Prior art: legacy ships `<720px` card collapse via mandatory `data-th` strings on every cell.
  - Spec: ship **horizontal scroll only**. Scroll wrapper gets `tabindex="0"` + `role="region"` + `aria-labelledby` → `<caption>` id **only when the content actually overflows** (`scrollWidth > clientWidth`, evaluated dynamically). No card-stack, no shrink-text, no `data-th` requirement. Card-style collapse is the consumer's call if they need it.
  - Reason: matches Figma's fixed-width intent; drops legacy's hidden `data-th` contract; avoids a non-interactive focus stop on non-scrollable tables.

- **Caption contract**
  - Figma: no caption drawn.
  - Research: `<caption>` is the preferred accessible-name source — "both visible and screen reader accessible."
  - Prior art: legacy always renders caption, SR-only by default via `ScreenReaderOnly`, forces `caption-side: bottom`.
  - Spec: **caption is required**, enforced at the type level on the root `Table`. Whether it is visible or screen-reader-only is a caller decision (prop) with an SD3-typical default — builder's call on the exact prop shape.
  - Reason: a11y win; matches APG + Inclusive Components; required-via-types makes the a11y contract enforceable instead of easily forgotten.

- **Row interaction — hover, selected, clickable row**
  - Figma: no row hover / selected / disabled drawn.
  - Research: row-level interaction is composed from embedded widgets; no table-level keyboard contract.
  - Prior art: no SD3 row-interaction tokens exist; legacy ships no hover/selected either.
  - Spec: SD3 Table v1 ships **no row-state tokens and no row-click primitive**. Consumers who need a clickable row compose externally via Digdir Designsystemet's [ClickDelegate](https://designsystemet.no/no/components/utilities/clickdelegate), wrapping a link inside a cell to expand its hit area to the enclosing row. Row selection (checkbox column) stays out of scope for v1.
  - Reason: ClickDelegate solves the clickable-row case without inventing SDS-side row state; keeps v1 surface small.

- **Zebra striping + header bottom-border**
  - Figma: present in every example frame, token-bound at composition level; designer sticky _"Vil man ha zebra striper?"_ flags the default as undecided.
  - Research: Inclusive Components endorses zebra as a scanning aid; GOV.UK silent.
  - Prior art: no existing SD3 pattern.
  - Spec: both are **opt-in** on root `Table`, off by default. Builder picks the exact prop/attribute names.
  - Reason: Figma ships the tokens so the visual is ready; default-off until designers settle the house style.

- **`size` cascade**
  - Figma: `size` is drawn on each cell component.
  - Research: silent.
  - Prior art: SD3 convention is `size` on the root, cascaded to children via React Context (Fieldset, Pagination, ToggleGroup).
  - Spec: `size: "standard" | "compact"` lives on the root `Table` (default `"standard"`) and cascades to child cells via Context. Per-cell overrides remain possible. Children render `[data-size]` so CSS keys off the attribute.
  - Reason: follows the SD3 cascade pattern; `SizeDensity` type already shared.

## Overview

A static data-table kit: a thin `Table` root (scroll wrapper + `<caption>` + size context) and two cell components — `TableHeading` for `<th>` and `TableContent` for `<td>`. Consumers wire the semantic `<thead>`/`<tbody>`/`<tr>` structure themselves and drop SD3 cells into it.

Reach for it to compare values across multiple rows or when data has a natural tabular structure. Don't use it for page layout, dashboard summary cards, or key/value detail pairs — a definition list is the right primitive for those.

## Variant axes

### Table (root)

| Axis | Values                | Default    | Figma label mapping | Notes                                                                            |
| ---- | --------------------- | ---------- | ------------------- | -------------------------------------------------------------------------------- |
| size | `standard`, `compact` | `standard` | n/a (resolved)      | Set once on the root; cascades to `TableHeading` and `TableContent` via Context. |

The root is a SPEC-level synthesis; Figma does not draw it. `size` on the root reflects the Figma `size` axis on both cell components.

### TableHeading

| Axis  | Values                | Default    | Figma label mapping | Notes                                                                                                                                    |
| ----- | --------------------- | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| align | `left`, `right`       | `left`     | Figma: `alignment`  | Controls text alignment and sort-icon position. Right-aligned renders the sort icon before text.                                         |
| size  | `standard`, `compact` | `standard` | Figma: `size`       | Standard = 48px min height, 8px vertical padding. Compact = 40px min height, 4px vertical padding. Normally inherited from `Table` root. |

### TableContent

| Axis  | Values                | Default    | Figma label mapping                                 | Notes                                                                                                                                                        |
| ----- | --------------------- | ---------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| align | `left`, `right`       | `left`     | Figma: `variant` (`Left aligned` / `Right aligned`) | Same axis as `TableHeading.align`. `Placeholder` is not a variant — see Resolved tradeoffs.                                                                  |
| size  | `standard`, `compact` | `standard` | Figma: `size`                                       | Same dimensions as `TableHeading`. In Compact + arbitrary-children content, the inner slot is 24px high (non-flexing). Normally inherited from `Table` root. |

## Interaction states

Figma draws no hover, focus, pressed, selected, or disabled states on either cell component, and ships no sort-direction states.

- **Cell level:** no component-level interaction states shipped. Focus rings come from embedded interactive widgets (sort button, checkbox, link, input) via the global SD3 focus-ring styles.
- **Sort affordance:** driven by `aria-sort` on the active `<th>` (ascending | descending | attribute absent). The `TableHeading.icon` slot swaps between `SortAscending` / `SortDescending` from `@sikt/sds-icons`; the sortable-but-unsorted treatment is an open gap.
- **Scroll wrapper:** gains `tabindex="0"` + `role="region"` + `aria-labelledby` pointing at the `<caption>` id **only when the wrapper's `scrollWidth > clientWidth`**. The focus ring on the wrapper matches the global SD3 `:focus-visible` outline.
- **Clickable rows:** not an SD3 feature — compose externally with Digdir Designsystemet's [ClickDelegate](https://designsystemet.no/no/components/utilities/clickdelegate).

## Slots

### Table (root)

| Slot     | Content                                                                                               | Constraint                                                       |
| -------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| caption  | Text for `<caption>`                                                                                  | **Required** at type level. Visible or SR-only is a caller prop. |
| children | `<thead>` / `<tbody>` and `<tr>` the consumer writes, containing `TableHeading`/`TableContent` cells. | Required.                                                        |

### TableHeading

| Slot    | Content                             | Constraint                                                                                                          |
| ------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| heading | Text label for the column.          | Semibold body-lg (18/28). Default label in Figma: `"Heading"`.                                                      |
| icon    | Sort indicator (consumer-supplied). | Shown only when sortable. 24×24. Position inverts with `align`: trailing on left-aligned, leading on right-aligned. |

### TableContent

| Slot      | Content                                               | Constraint                                                                                   |
| --------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| cellLabel | Primary cell text.                                    | Regular body-md (16/24). For the text-content case.                                          |
| cellText  | Secondary text line below `cellLabel`.                | Regular body-sm (14/22), `color/text/secondary` #595959. Gap of 4px (`space/component/100`). |
| children  | Arbitrary content (checkbox, input, CTA, link, etc.). | Standard size: slot flexes full height. Compact size: slot is 24px fixed.                    |

## Internal composition

| Internal part                        | Rendered when                         | Notes                                                                                                |
| ------------------------------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Scroll wrapper (`Table`)             | Always                                | `overflow-x: auto`. Gains `tabindex="0"` + `role="region"` + `aria-labelledby` only when scrollable. |
| `<caption>` (`Table`)                | Always rendered (required prop)       | Visible or SR-only per caller. Builder picks the exact knob.                                         |
| Heading text (`TableHeading`)        | Always                                | `<p>`-style text inside `<th>`.                                                                      |
| Sort icon (`TableHeading`)           | When the column is sortable           | Position inverts with `align`. Icon chosen by `aria-sort` state. See "Icons used" + open questions.  |
| Secondary cell text (`TableContent`) | Text-content case with secondary line | 4px gap below `cellLabel`.                                                                           |
| Children slot (`TableContent`)       | Non-text content                      | Full-height flex in Standard, 24px fixed in Compact.                                                 |

## Icons used

### Slot icons (consumer supplies via `TableHeading.icon`)

| Slot | Recommended icon(s) in Figma / sds-icons                                                                          | Notes                                                                                                                                                                   |
| ---- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| icon | `@sikt/sds-icons` `SortAscending` (for `aria-sort="ascending"`), `SortDescending` (for `aria-sort="descending"`). | Figma's default is a neutral double-chevron glyph — no equivalent asset exists in `@sikt/sds-icons`. Sortable-but-unsorted treatment is unresolved; see Open questions. |

### Internal icons

None. `TableContent` renders no icons itself. Checkboxes, inputs, and CTA buttons in the Example frames are consumer content inside the `children` slot.

## Accessibility

Sourced from `research.md`.

- **WAI-ARIA pattern:** [APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/). Native `<table>` + `<caption>` + `<thead>`/`<tbody>`/`<tr>` + `<th scope="col">`/`<th scope="row">`/`<td>` carries every required role implicitly. **Do not** add explicit roles on native elements.
- **Semantic element:** `<table>` (wrapped in the Table root's scroll `<div>`), `<caption>`, `<thead>`/`<tbody>`, `<tr>`, `<th scope="col"|"row">`, `<td>`.
- **Keyboard map:**

| Key                          | Action                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| (none, at table level)       | Static tables carry no table-level keyboard contract.                                                                    |
| Tab                          | Moves between embedded interactive widgets (sort button, row checkbox, cell button, cell input, cell link) in DOM order. |
| Enter / Space on sort button | Toggles sort on that column (native `<button>` behaviour).                                                               |
| Space on row checkbox        | Toggles selection (native `<input type="checkbox">` behaviour).                                                          |
| Tab onto scroll wrapper      | Only when the wrapper is scrollable; keyboard users can then pan horizontally.                                           |

- **ARIA attributes:**

| Attribute                         | On element                                     | Value / state                                                                                  |
| --------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `aria-labelledby`                 | scroll wrapper **and** `<table>` as needed     | Points at the `<caption>` id. Single source of truth.                                          |
| `aria-describedby`                | `<table>`                                      | Optional, references a helper paragraph if caption can't fit all the context.                  |
| `aria-sort`                       | the single currently-sorted `<th scope="col">` | `"ascending"` or `"descending"`. Omit on unsorted columns. Never set on the inner sort button. |
| `role="region"`                   | scroll wrapper                                 | Only when scrollable.                                                                          |
| `aria-rowcount` / `aria-colcount` | `<table>`                                      | Only for virtualised / paginated tables. Not needed for v1.                                    |

- **Focus management:** rely on the global SD3 `:focus-visible` outline for every interactive descendant; after sort-toggle keep focus on the sort button; after checkbox selection keep focus on the checkbox. No focus trapping (tables are not overlays).
- **Screen reader name:** `<caption>` is the accessible name. Caption required-via-types enforces this. If the scroll wrapper is landmarked, it carries `aria-labelledby` → same caption id.

## Best-practice notes

- Native `<table>` beats ARIA — APG: _"authors are strongly encouraged to use a native HTML `table` element whenever possible."_ [APG Table](https://www.w3.org/WAI/ARIA/apg/patterns/table/).
- `<th scope="col">` and `<th scope="row">` have measurable effect on screen-reader behaviour — Inclusive Components: _"Using column headers in this way is not just to be 'semantically correct'. There is a manifest effect on screen reader behavior."_ [Inclusive Components — Data tables](https://inclusive-components.design/data-tables/).
- Sort buttons must be real `<button type="button">` inside the `<th>`. Don't make the `<th>` clickable, don't use `<a>`, don't use `role="button"`. `modern-web-guidance:sortable-table`.
- Keep the sort button label as the column name; let `aria-sort` convey state. _"DO NOT change the button's label to describe the action ('Sort ascending')."_ `modern-web-guidance:sortable-table`.
- Sticky header needs `border-collapse: separate; border-spacing: 0;` plus per-cell `border-bottom` and an opaque `<th>` background. `border-collapse: collapse` breaks `position: sticky`. MDN + `modern-web-guidance:responsive-table`.
- Row reorder on sort must move `<tr>` nodes (ideally `node.moveBefore(row, null)`), not rebuild `<tbody>` with `innerHTML` — the latter destroys focus, embedded widget state, and view transitions. `modern-web-guidance:sortable-table`.
- Announce sort changes with a single `role="status"` live region — never put `aria-live` on the table itself.
- Numeric columns right-align. GOV.UK: _"When comparing columns of numbers, align the numbers to the right in table cells."_ [GOV.UK — Table](https://design-system.service.gov.uk/components/table/). Matches `align="right"`.
- Prefer `table-layout: fixed` + explicit column widths so columns stay aligned across sticky rows and horizontal scroll — Figma's fixed widths (240/281/134…) back this up.

## Prior-art observations

Observations only — the user decisions in Resolved tradeoffs settle how SD3 responds.

- **Legacy `@sikt/sds-table` surface:** seven-part family (`Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeader`, `TableCell`). Each wraps its native element and forwards HTML attributes. Notable contracts:
  - `Table.caption` required; auto-wrapped in `ScreenReaderOnly` unless `showCaption`; forced `caption-side: bottom`.
  - `TableCell["data-th"]` **required** — drives a `::before` label when the table collapses to a card layout at `<720px`.
  - `.sds-table` wraps the `<table>` in a `overflow-x: auto` scroll region.
  - Header typography is uppercase overline — Figma's `TableHeading` is semibold body-lg mixed case. This is a visual regression target.
- **Neighbouring SDS patterns:**
  - Emphasis/kind axis consistently named `variant`; density consistently `size: "standard" | "compact"` (shared `SizeDensity` type in `packages/design-system/types/index.ts:25`).
  - `data-size` on the root is how density is reflected to CSS (`packages/design-system/src/Pagination/src/Pagination.tsx:84`, `packages/design-system/src/StatusMessage/src/StatusMessage.tsx:72`).
  - Multi-part components expose `Namespace.Part` sub-components (`Card.Image`, `List.Unordered`, `Fieldset.Legend`) with `data-part` attributes on sub-parts.
  - i18n follows the Pagination recipe — `locale | labels` union prop, nb default, `resolveI18n()` helper (`packages/design-system/src/Pagination/src/Pagination.tsx:13-46`). Any user-facing strings (e.g. sort labels for `aria-label`) should follow this.
  - No SD3 component currently exposes `aria-sort` or an `align`/`alignment` axis — Table sets precedent.
- **Divergences from Figma:**
  - Figma ships atoms; SDS convention ships multi-part families. Resolved: atoms + thin root — see Resolved tradeoffs.
  - Figma's `TableContent.variant` conflates alignment + a `Placeholder` content bucket. Resolved: `Placeholder` is not a variant in code.
  - Figma display-cases axis values (`Left aligned`); SD3 uses kebab-case. Resolved: `align="left" | "right"`.
  - No sort-direction states, no row hover/selected tokens, no caption, no responsive strategy drawn in Figma — v1 either defers (responsive, row interaction) or imports an external pattern (sort icons from `@sikt/sds-icons`, clickable rows via Digdir ClickDelegate).

## Design tokens

Record of what Figma binds. Whether these exist in the SD3 CSS catalog and how to express them in CSS is the implementation step's call.

### Figma-bound tokens

| Figma token                           | CSS property                                                         | Applies to                                    | Raw value |
| ------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------- |
| `color/text/primary`                  | `color`                                                              | `TableHeading` text, `TableContent.cellLabel` | `#0a0132` |
| `color/text/secondary`                | `color`                                                              | `TableContent.cellText` (secondary line)      | `#595959` |
| `color/icon/primary`                  | `color`                                                              | `TableHeading` sort icon                      | `#0a0132` |
| `typography/size/text/body-lg`        | `font-size`                                                          | `TableHeading` text                           | `18px`    |
| `typography/line-height/text/body-lg` | `line-height`                                                        | `TableHeading` text                           | `28px`    |
| `typography/weight/semibold`          | `font-weight`                                                        | `TableHeading` text                           | `600`     |
| `typography/size/text/body-md`        | `font-size`                                                          | `TableContent.cellLabel`                      | `16px`    |
| `typography/line-height/text/body-md` | `line-height`                                                        | `TableContent.cellLabel`                      | `24px`    |
| `typography/size/text/body-sm`        | `font-size`                                                          | `TableContent.cellText`                       | `14px`    |
| `typography/line-height/text/body-sm` | `line-height`                                                        | `TableContent.cellText`                       | `22px`    |
| `typography/weight/regular`           | `font-weight`                                                        | `TableContent.cellLabel` + `cellText`         | `400`     |
| `space/component/300`                 | `padding-inline`                                                     | Both cell components                          | `12px`    |
| `space/component/200`                 | `padding-block` (standard); `gap` between heading text and sort icon | Both cell components                          | `8px`     |
| `space/component/100`                 | `padding-block` (compact); gap between `cellLabel` and `cellText`    | Both cell components                          | `4px`     |
| `spacing/border/weight/md`            | `border-bottom-width`                                                | Header-row bottom border (composition layer)  | `2px`     |
| `color/border/subtle`                 | `border-bottom-color`                                                | Header-row bottom border (composition layer)  | `#e0e0e0` |
| `color/interaction/neutral/default`   | `background-color`                                                   | Zebra odd-row background (opt-in)             | `#e5e5e5` |
| `color/surface/default-1`             | `background-color`                                                   | Sticky header row background                  | `#ffffff` |

### Hardcoded values

None. Every value on both cell components, and on the composed Example frames, resolves to a Figma variable.

### Dimension-affecting asymmetries

None. The two cell components share identical padding/sizing within each `size` value.

## Reference screenshots

- ![TableHeading component set (4 variants)](./screenshots/component-set-table-heading.png)
- ![TableContent component set (6 variants)](./screenshots/component-set-table-content.png)
- ![Example — row-heading column + zebra rows](./screenshots/example-row-heading.png)
- ![Example — sorting header](./screenshots/example-sorting.png)
- ![Example — sticky header](./screenshots/example-sticky-header.png)
- ![Example — checkbox selection column](./screenshots/example-checkbox.png)
- ![Example — input field in cells](./screenshots/example-input-field.png)
- ![Example — CTA button in cell](./screenshots/example-cta.png)

## Open questions & gaps

- **Sortable-but-unsorted icon.** `@sikt/sds-icons` ships `SortAscending` and `SortDescending` but no neutral sort glyph matching Figma's double-chevron. Options for the builder: (a) request a new `SortNeutral` / `SortUpDown` asset from the icons track, (b) show `SortAscending` at reduced opacity on non-active sortable columns, (c) hide the icon entirely on non-active columns. Decision needed before sort stories can be built.
- **Figma "In progress" status.** The description-heading frame carries an _"In progress"_ tag; the designers' own stickies (_"Gjøre eksemplene til komponenter?"_, _"Vil man ha zebra striper? Border?"_) show the component is not fully landed on their side. Confirm the atoms are stable enough to build against before implementation starts.
- **`color/surface/default-1` on sticky headers.** The sticky-header Example frame binds this surface token on the header row; the row-heading Example doesn't. Confirm this is intentional (the opaque background is needed for sticky positioning to not reveal scrolling rows underneath) and whether the builder should apply it automatically when the sticky-header opt-in is engaged, or require the consumer to opt into it separately.

## Documentation text (verbatim from Figma)

From the `.Description heading` frame on the Table section:

> Table
> (Tag: "In progress")
>
> Table presenterer strukturert informasjon i rader og kolonner. Den brukes når brukeren har behov for å sammenligne verdier på tvers av flere elementer, eller når dataene har en naturlig tabellstruktur.

The long "En kollega nevnte at en del av filene i fellesmappa hadde navnekollisjon…" body in the description-heading metadata is placeholder lorem left over from the description template — ignored here.

Designer stickies on the page:

- "Gjøre eksemplene til komponenter?" — Should the Examples be promoted to proper Figma components?
- "Sjekke med designerne om behov. Vil man ha zebra striper? Border?" — Need to confirm with designers whether zebra stripes and borders are desired.
