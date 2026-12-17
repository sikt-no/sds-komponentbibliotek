# Breadcrumb — Follow-ups

Non-blocking items raised by the pipeline. Triage into issues when picked up.

## From figma.md

- The `.Breadcrumb atoms` component set has an internal `state=Hover` (Standard) that lays out text differently (`flex-col items-center` vs other states' `items-start`) — worth flagging to the designer as a potential inconsistency.
- No `disabled` state is drawn for breadcrumb items — confirm intentional; document explicitly as out of scope for v1.

## From research.md

- GOV.UK omits the current page from the trail; Figma demo includes it as the final item. Align the copywriting guidance in Storybook once the API is settled.
- The modern-web-guidance `breadcrumbs` guide documents a "long trails" collapse pattern (…-button) — potential future enhancement for deeply nested hierarchies, not in scope for v1.
- Verify `border/primary-hover` and `border/primary-pressed` Figma token names against the actual CSS token catalog before implementation (see `feedback_verify-subagent-tokens.md`).

## From prior-art.md

- If SD3 adopts Figma's icon-based separators, the CSS `content: "/"` separator approach in `@sikt/sds-breadcrumbs` is effectively retired — note in the migration guide.
- The legacy package has no `size` prop; migrating consumers will encounter `size?: SizeDensity` as a net-new prop — worth calling out in release notes.
