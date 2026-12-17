# Breadcrumb — Figma extraction

**Figma URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3882
**File key:** 0aelUwbn2Ivir3T2JfhdOo
**NodeId:** 27792:3882
**Page URL (navigation only):** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=13122-8446&p=f&m=dev
**Captured:** 2026-12-14

## Overview

A horizontal navigation trail showing the user's location in a site hierarchy, with two layout variants — a full multi-level breadcrumb for large/medium screens and a compact "back" link for small screens.

## Documentation text (verbatim)

From the Meta frame Properties table:

> Example
> Large / medium screen
> (shows: Hjemme › Nivå 1 › Nivå 2 › Nivå 3 › Nivå 4 › Denne siden)
>
> Small screen
> På små skjermer, bruk denne varianten.
> (shows: ← Tilbake)

Component description (from Figma component docs):

> For desktop og tablet brukes "Large / Medium" variantene. For små mobilskjermer brukes "Small".

## Variant axes

| Axis     | Values                      | Default          | Figma label mapping | Notes                                                                                   |
| -------- | --------------------------- | ---------------- | ------------------- | --------------------------------------------------------------------------------------- |
| `screen` | `Large / Medium` \| `Small` | `Large / Medium` | As-is               | On `Small`: renders an arrow-left icon + a single "back" link instead of the full trail |
| `size`   | `Standard` \| `Compact`     | `Standard`       | As-is               | Controls text size (18px vs 16px) and icon size (18×18 vs 16×16)                        |

## Interaction states

States apply to individual breadcrumb link atoms (`.Breadcrumb atoms` component set), not the container:

- **Default** — primary text colour, underline decoration
- **Hover** — `primary-hover` text colour, thicker underline
- **Pressed** — `primary-pressed` text colour, thicker underline
- **Focus** — same as Default/Hover appearance + 2px focus ring, inset `−4px`, `border-radius: 4px`
- **Current** — `secondary` text colour, no underline (non-interactive, represents current page)

## Slots

| Slot           | Content                                                                                  | Constraint                                                                   |
| -------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `slotStandard` | Middle breadcrumb items (Level 2 … Level N) + their separator icons, for `size=Standard` | Consumer provides instances of `.Breadcrumb atoms` + `CaretRight` separators |
| `slotCompact`  | Middle breadcrumb items for `size=Compact`                                               | Same as above but sized for compact                                          |

Both slots appear between the fixed "Home" + "Level 1" prefix and the fixed "Current page" suffix. The first two levels (Home, Level 1) and the last level (Current page) are always rendered by the component itself; only intermediate levels are slotted.

## Internal composition

| Internal part                               | Rendered when                                | Notes                                                        |
| ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| Home atom + Level 1 atom + their separators | `screen=Large / Medium`                      | Always present; text "Hjemme" / "Nivå 1" in Figma demo       |
| `slotStandard` / `slotCompact` region       | `screen=Large / Medium`                      | Consumer-filled slot for intermediate levels                 |
| Current page atom                           | `screen=Large / Medium`                      | Non-interactive, `state=Current`; text "Denne siden" in demo |
| ArrowLeft icon + back-link atom             | `screen=Small`                               | Replaces full trail; text "Tilbake" in demo                  |
| CaretRight separators                       | `screen=Large / Medium`, between every level | Internal icons, sized per `size` axis                        |

## Icons

### Slot icons

None — consumers supply breadcrumb item content, not icons.

### Internal icons

- **CaretRight** — `18×18` (Standard) / `16×16` (Compact); rendered between every breadcrumb level on `screen=Large / Medium`. Color: `color/icon/primary` (#0a0132).
- **ArrowLeft** — `18×18` (Standard) / `16×16` (Compact); rendered as prefix on `screen=Small`. Color: `color/icon/primary`.

## Design tokens

### Figma-bound

| Figma token                           | CSS property                          | Applies to                                              |
| ------------------------------------- | ------------------------------------- | ------------------------------------------------------- |
| `color/text/primary`                  | `color`                               | Link text — Default state                               |
| `color/text/secondary`                | `color`                               | Link text — Current state                               |
| `color/text/primary-hover`            | `color`                               | Link text — Hover state                                 |
| `color/text/primary-pressed`          | `color`                               | Link text — Pressed state                               |
| `color/icon/primary`                  | `fill` / `color`                      | CaretRight and ArrowLeft icons                          |
| `border/primary-hover`                | `border-color` / underline decoration | Underline — Hover state                                 |
| `border/primary-pressed`              | `border-color` / underline decoration | Underline — Pressed state                               |
| `focus/border`                        | `outline-color` / `border-color`      | Focus ring on link atoms                                |
| `space/component/050`                 | `gap`                                 | Gap between icon and text within atom (2px)             |
| `space/component/100`                 | `gap`                                 | Gap between sibling breadcrumb items in container (4px) |
| `typography/size/text/interaction-lg` | `font-size`                           | Standard size atoms (18px)                              |
| `typography/size/text/interaction-md` | `font-size`                           | Compact size atoms (16px)                               |
| `typography/weight/regular`           | `font-weight`                         | All atoms                                               |

### Dimension-affecting asymmetries

| Property                      | Variants that bind it                                           | Variants that DON'T    | Intent                                                                                    |
| ----------------------------- | --------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------- |
| Underline position (`bottom`) | Default/Focus: `0` / `−1px`; Hover/Pressed: `−0.5px` / `−1.5px` | Current (no underline) | Thicker underline on interactive states shifts baseline slightly — intentional per design |
| Icon size                     | Standard: `18×18`                                               | Compact: `16×16`       | Each size axis gives icons a matching pixel grid                                          |

## Reference screenshots

| NodeId     | Target path                                                                      |
| ---------- | -------------------------------------------------------------------------------- |
| 27792:3882 | `packages/design-system/src/Breadcrumb/spec/screenshots/screen-large-medium.png` |
| 27792:3602 | `packages/design-system/src/Breadcrumb/spec/screenshots/atoms-all-states.png`    |

## Code Connect inputs

### Breadcrumbs (top-level component set)

- **NodeId:** 27792:3882
- **URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3882
- **Variant properties:**

| Figma name | Values                      |
| ---------- | --------------------------- |
| `screen`   | `Large / Medium` \| `Small` |
| `size`     | `Standard` \| `Compact`     |

- **Boolean properties:** none
- **Instance-swap slots:** `slotStandard` — example: BreadcrumbAtoms (Level 2…N + separators); `slotCompact` — same, compact-sized
- **Text properties:** none

### .Breadcrumb atoms (individual item component set)

- **NodeId:** 27792:3602
- **URL:** https://www.figma.com/design/0aelUwbn2Ivir3T2JfhdOo/SDS-Komponenter?node-id=27792-3602
- **Variant properties:**

| Figma name | Values                                                    |
| ---------- | --------------------------------------------------------- |
| `size`     | `Standard` \| `Compact`                                   |
| `state`    | `Default` \| `Hover` \| `Pressed` \| `Focus` \| `Current` |

- **Boolean properties:** none
- **Instance-swap slots:** none
- **Text properties:** `text` (link label, default "Link text"; demo values "Hjemme", "Nivå 1–4", "Denne siden", "Tilbake")

## Open questions

- The `slotStandard` / `slotCompact` naming in Figma is size-specific — confirm whether the React API should use a single `children` prop and size-cascade internally, or expose two separate slot props.
- The Figma component always shows the first two levels (Home + Level 1) hardcoded. Confirm whether the full item list (including Home and Level 1) should be consumer-controlled via children/slots in code, or if only the middle items are slotted.

## Follow-ups

- The `.Breadcrumb atoms` component set has an internal `state=Hover` (Standard) that lays out text differently (`flex-col items-center` vs other states' `items-start`) — worth flagging to the designer as a potential inconsistency, though it may be intentional for text centering at hover.
- ArrowLeft icon on `screen=Small` shows "Tilbake" as the back label — the i18n default should be confirmed (Norwegian "Tilbake" vs locale-aware string).
- No `disabled` state is drawn for breadcrumb items — confirm this is intentional.
