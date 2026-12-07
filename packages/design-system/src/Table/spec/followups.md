# Table — Follow-ups

Non-blocking items raised by the pipeline. Triage into issues when picked up.

## From build (sd3-builder, 2026-11-23)

- Add a neutral `ArrowsDownUp` sort icon to `@sikt/sds-icons`. The `Sortable` story currently uses `SortAscendingIcon` at `opacity: 0.4` as a placeholder for sortable-but-unsorted columns; swap it in once the icon ships. Figma team has been alerted.

## From figma.md

- Promote the Examples section to real Figma components once the API lands, per the designer's own sticky — would make future spec extractions catch zebra/sticky/selection as variants rather than compositions.
- Sticky-header example binds `color/surface/default-1` on the header row — a one-off binding not present on the non-sticky row-heading example. If stickiness becomes a variant in Figma, capture this difference.
- Confirm whether `TableContent`'s arbitrary-content case can ever carry a secondary line of helper text (today the secondary `cellText` affordance is only available in the text-content case).

## From research.md

- Column resizing, drag-reorder, virtualisation, and server-driven pagination are out of scope for v1 — park until a real consumer needs them.
- Consider shipping a `useSortableTable()` hook so sort logic (`Intl.Collator`, data-type dispatch, stable sort) is reusable without consumers re-implementing it per table.
- Revisit row-reorder view-transition animation when `moveBefore()` + element-scoped view transitions reach Baseline (both Limited availability as of 2026-11). Low priority.
- If selectable tables land later, consider a `TableToolbar` surface (bulk-action bar). The arbitrary-content slot already accommodates row checkboxes, so the primitive is there.
- Document in sd3-builder guidance that `border-collapse: collapse` is incompatible with sticky headers; mandate `border-collapse: separate; border-spacing: 0;` with per-cell `border-bottom`.

## From prior-art.md

- Legacy exposes a dual target (`wrapperProps` for the scroll wrapper, `...rest` for the `<table>`). Builder decides whether SD3 keeps that split or forwards rest-props to only one target.
- Legacy forces `caption-side: bottom`. Confirm with designers whether this is still the SDS stance before porting.
- Consider whether an internal `TableContext` (mirroring `FieldsetContext` / `PaginationContext`) carries more than just `size` — e.g. selection mode, sort state, i18n — if those features arrive later.
- Loop back to the designer's second sticky ("Gjøre eksemplene til komponenter?") once the API lands.
