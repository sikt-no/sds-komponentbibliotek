# Table — Figma extraction

**Figma URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=13123-21234&p=f&m=dev
**File key:** 0aelUwbn2Ivir3T2JfhdOo
**NodeId:** 13123:21234
**Captured:** 2026-11-23

## Overview

The Table page in Figma does not define a single `Table` component. It defines two atomic cell components — `TableHeading` (header cells) and `TableContent` (body cells) — plus an Examples section that composes them into full tables (row heading, checkbox select, sorting, input field, CTA, sticky header). A `Table` React component is expected to orchestrate semantic `<table>` markup around these cell visuals.

## Documentation text (verbatim)

From the `.Description heading` frame on the Table section:

> Table
> (Tag: "In progress")
>
> Table presenterer strukturert informasjon i rader og kolonner. Den brukes når brukeren har behov for å sammenligne verdier på tvers av flere elementer, eller når dataene har en naturlig tabellstruktur.

The long "En kollega nevnte at en del av filene i fellesmappa hadde navnekollisjon…" body text that appears in the description-heading metadata is **placeholder lorem** left over from the description template — ignore it; the short paragraph above is the real description.

Designer stickies on the page:

- "Gjøre eksemplene til komponenter?" — Should the Examples be promoted to proper Figma components?
- "Sjekke med designerne om behov. Vil man ha zebra striper? Border?" — Need to confirm with designers whether zebra stripes and borders are desired.

## Variant axes

Two cell components live on the page — `TableHeading` and `TableContent`. Their variant axes are listed separately because they are distinct components in Figma.

### TableHeading

| Axis      | Values                | Default    | Figma label mapping | Notes                                                                                                                         |
| --------- | --------------------- | ---------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| alignment | `Left`, `Right`       | `Left`     | Figma: `alignment`  | Controls left vs. right alignment of the header text and the sort icon position. Right-aligned renders sort-icon before text. |
| size      | `Standard`, `Compact` | `Standard` | Figma: `size`       | Standard = 48px min height, 8px vertical padding. Compact = 40px min height, 4px vertical padding.                            |

### TableContent

| Axis    | Values                                         | Default        | Figma label mapping | Notes                                                                                                                                                              |
| ------- | ---------------------------------------------- | -------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| variant | `Left aligned`, `Right aligned`, `Placeholder` | `Left aligned` | Figma: `variant`    | Left/Right aligned render a text cell with optional secondary text. Placeholder renders a slot for arbitrary content (checkbox, input, button, link).              |
| size    | `Standard`, `Compact`                          | `Standard`     | Figma: `size`       | Standard = 48px min height, 8px vertical padding. Compact = 40px min height, 4px vertical padding. In Compact + Placeholder the inner slot is 24px high (no flex). |

## Interaction states

Figma does not draw hover, focus, pressed, selected, or disabled states for either `TableHeading` or `TableContent`. No state=… variants exist on either component set.

The sort affordance in `TableHeading` is driven only by the `showIcon` boolean + `icon` slot (default asset is a double-chevron sort glyph). No separate sort-direction state is captured as a variant.

## Slots

### TableHeading

| Slot    | Content                                                            | Constraint                                                                                                                                   |
| ------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| heading | Text label for the column.                                         | Text property. Default `"Heading"`. Semibold body-lg (18/28).                                                                                |
| icon    | Instance-swap for the sort indicator (shown when `showIcon=true`). | Gated by `showIcon`. Default asset is the sort double-chevron (`#0a0132`, 24px). Appears trailing in left-aligned, leading in right-aligned. |

### TableContent

| Slot            | Content                                                        | Constraint                                                                                                                                                                     |
| --------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| cellLabel       | Primary cell text (Left/Right aligned variants).               | Text property. Default `"Cell label"`. Regular body-md (16/24).                                                                                                                |
| cellText        | Secondary text line below cellLabel (gated by `showCellText`). | Text property. Default `"Secondary"`. Regular body-sm (14/22), `color/text/secondary` #595959.                                                                                 |
| children (slot) | Arbitrary content for the Placeholder variant.                 | Only rendered when `variant=Placeholder`. Standard: slot is full height, flexes. Compact: slot is 24px fixed height. Used in examples for Checkbox, Input field, Button (CTA). |

## Internal composition

| Internal part        | Rendered when                                                                   | Notes                                                                  |
| -------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Heading text (`<p>`) | TableHeading, `alignment=Left` or `Right`                                       | Always drawn.                                                          |
| Sort icon            | TableHeading, `showIcon=true`                                                   | Position inverts with `alignment`: trailing on Left, leading on Right. |
| Secondary cell text  | TableContent, `variant ∈ {Left aligned, Right aligned}` and `showCellText=true` | Vertical gap `space/component/100` (4px).                              |
| Placeholder slot     | TableContent, `variant=Placeholder`                                             | No cell text rendered.                                                 |

## Icons

### Slot icons

- `TableHeading.icon` — consumer-swappable sort indicator. Default: double-chevron sort glyph, 24×24. Colour `color/icon/primary` #0a0132. Shown only when `showIcon=true`.

### Internal icons

None — `TableContent` renders no icons itself. The checkbox / input / button artwork visible in the Examples section are consumer-provided content inside the Placeholder slot.

## Design tokens

Merged across `TableHeading`, `TableContent`, and the Examples section composition.

### Figma-bound

| figmaToken                            | cssProperty                                                        | appliesTo                                                 | Raw value |
| ------------------------------------- | ------------------------------------------------------------------ | --------------------------------------------------------- | --------- |
| `color/text/primary`                  | `color`                                                            | TableHeading heading text, TableContent cellLabel         | #0a0132   |
| `color/text/secondary`                | `color`                                                            | TableContent cellText (secondary line)                    | #595959   |
| `color/icon/primary`                  | `color`                                                            | TableHeading sort icon                                    | #0a0132   |
| `typography/size/text/body-lg`        | `font-size`                                                        | TableHeading heading text                                 | 18px      |
| `typography/line-height/text/body-lg` | `line-height`                                                      | TableHeading heading text                                 | 28px      |
| `typography/weight/semibold`          | `font-weight`                                                      | TableHeading heading text                                 | 600       |
| `typography/size/text/body-md`        | `font-size`                                                        | TableContent cellLabel                                    | 16px      |
| `typography/line-height/text/body-md` | `line-height`                                                      | TableContent cellLabel                                    | 24px      |
| `typography/size/text/body-sm`        | `font-size`                                                        | TableContent cellText (secondary)                         | 14px      |
| `typography/line-height/text/body-sm` | `line-height`                                                      | TableContent cellText (secondary)                         | 22px      |
| `typography/weight/regular`           | `font-weight`                                                      | TableContent cellLabel + cellText                         | 400       |
| `space/component/300`                 | `padding-inline`                                                   | Both components (cell horizontal padding)                 | 12px      |
| `space/component/200`                 | `padding-block` (Standard size); inter-column gap in TableHeading  | Both components; `gap` between heading text and sort icon | 8px       |
| `space/component/100`                 | `padding-block` (Compact size); gap between cellLabel and cellText | Both components                                           | 4px       |
| `spacing/border/weight/md`            | `border-bottom-width`                                              | Header-row bottom border in composed tables (Examples)    | 2px       |
| `color/border/subtle`                 | `border-bottom-color`                                              | Header-row bottom border in composed tables (Examples)    | #e0e0e0   |
| `color/interaction/neutral/default`   | `background-color`                                                 | Zebra-striped odd row in Examples                         | #e5e5e5   |
| `color/surface/default-1`             | `background-color`                                                 | Sticky-header example row background                      | #ffffff   |

### Hardcoded values

None detected. Every colour, spacing, typography, and border value on both cell components resolves to a Figma variable. The row-level styling applied in the Examples section (border, zebra, sticky background) also binds to tokens.

### Dimension-affecting asymmetries

None. The two cell components share identical padding/sizing within each `size` value. No variant binds a border or outline that another doesn't.

## Reference screenshots

| NodeId                                                | Target path                                                                         |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 26731:8322 (TableHeading component set — 4 variants)  | `packages/design-system/src/Table/spec/screenshots/component-set-table-heading.png` |
| 2044:7845 (TableContent component set — 6 variants)   | `packages/design-system/src/Table/spec/screenshots/component-set-table-content.png` |
| 26745:3076 (Example: row-heading column + zebra rows) | `packages/design-system/src/Table/spec/screenshots/example-row-heading.png`         |
| 26758:7005 (Example: sorting header)                  | `packages/design-system/src/Table/spec/screenshots/example-sorting.png`             |
| 26758:7086 (Example: sticky header)                   | `packages/design-system/src/Table/spec/screenshots/example-sticky-header.png`       |
| 26745:3338 (Example: checkbox selection column)       | `packages/design-system/src/Table/spec/screenshots/example-checkbox.png`            |
| 26750:1243 (Example: input field in cells)            | `packages/design-system/src/Table/spec/screenshots/example-input-field.png`         |
| 26750:23064 (Example: CTA button in cell)             | `packages/design-system/src/Table/spec/screenshots/example-cta.png`                 |

## Code Connect inputs

The Table page in Figma publishes two top-level component sets. Any assembled "Table" shown in the Examples section is a frame — not a Figma component — so there is nothing to map for the composite.

### TableHeading

- **NodeId:** 26731:8322
- **URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=26731-8322

- **Variant properties:**

| Figma name  | Values                |
| ----------- | --------------------- |
| `alignment` | `Left`, `Right`       |
| `size`      | `Standard`, `Compact` |

- **Boolean properties:** `showIcon`
- **Instance-swap slots:** `icon` — example instance `Sort Icon` (double-chevron glyph)
- **Text properties:** `heading`

### TableContent

- **NodeId:** 2044:7845
- **URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=2044-7845

- **Variant properties:**

| Figma name | Values                                         |
| ---------- | ---------------------------------------------- |
| `variant`  | `Left aligned`, `Right aligned`, `Placeholder` |
| `size`     | `Standard`, `Compact`                          |

- **Boolean properties:** `showCellText`
- **Instance-swap slots:** `children` (slot, Placeholder variant only)
- **Text properties:** `cellLabel`, `cellText`

## Open questions

- **Scope: cell atoms vs. whole Table.** Figma ships only the two cell atoms; the composite `<table>` is only drawn as example frames. The `@sikt/sds-table` package being replaced presumably provides a full Table API (sorting, selection, sticky header, responsive overflow). SPEC.md needs to settle how much of that composite layer is in-scope for v1 vs. "atoms only, consumer wires `<table>` themselves". The two designer stickies ("Gjøre eksemplene til komponenter?" and "Vil man ha zebra striper? Border?") imply the designers themselves haven't landed this decision — raise before building.
- **Zebra striping + header border.** Present in every Example frame (`color/interaction/neutral/default` #e5e5e5 on alternating rows; `color/border/subtle` #e0e0e0 2px bottom border on the header row) but applied at the composition layer, not the cell variants. Confirm these are intended as default Table styling, not just example decoration.
- **Row hover / row selected state.** Not drawn anywhere in Figma. If the Table component is meant to support row-level interactivity (hover highlight, selected row via checkbox), designers need to supply tokens.
- **Sort direction states.** Only a single `Sort Icon` asset is shown (double-chevron, unsorted). No ascending/descending/none states are drawn. If sortable columns are a goal, designers need to supply the per-state icon(s) or confirm the component relies on consumer-provided icons.
- **Responsive/overflow behaviour.** Figma shows fixed-width columns (240/281/134/etc.). No guidance on horizontal scroll, truncation, or wrap.
- **"In progress" status tag.** The description heading carries an "In progress" warning tag — the component is not yet considered released in Figma. Confirm with designers that it is far enough along to build against.

## Follow-ups

- Promote the Examples section to real Figma components once the API lands, per the designer's own sticky — would make future spec extractions cleaner.
- Sticky-header example uses `color/surface/default-1` on the header row — a one-off binding not present on the un-stickied row-heading example. If stickiness becomes a variant, capture this difference.
- The `TableContent` Placeholder variant swallows the `cellText` secondary-text affordance; worth confirming whether Placeholder can ever carry a secondary line of helper text, or if the slot is truly single-content.
