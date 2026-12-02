/**
 * SDS values of tokens without an SD3 equivalent, for `--param unmapped=value`.
 *
 * Baked in because the codemod can't rely on `@sikt/sds-tokens` being installed in the project
 * it migrates. `css` is the value in `dist/css`, `js` the JS object's `$value`: they differ
 * (`0.75rem` vs `12px`, `light-dark()` vs the light color).
 * Tokens whose value changes at a breakpoint are left out on purpose: one value can't replace them.
 * `src/tokens.test.mjs` checks this file against `@sikt/sds-tokens`.
 */
const values: Partial<Record<string, { css: string; js: string }>> = {
  "base-size-xxl": { css: "192px", js: "192px" },
  "color-shadow-elevated-default": {
    css: "light-dark(#0000001a, #00000080)",
    js: "#0000001a",
  },
  "color-shadow-elevated-hover": {
    css: "light-dark(#00000040, #000000bf)",
    js: "#00000040",
  },
  "space-grid-full": { css: "100%", js: "100%" },
  "typography-fontsize-100": { css: "0.75rem", js: "12px" },
  "typography-fontsize-1000": { css: "2.25rem", js: "36px" },
  "typography-fontsize-1400": { css: "4rem", js: "64px" },
  "typography-fontsize-1500": { css: "4.5rem", js: "72px" },
  "typography-lineheight-xs": { css: "1.15", js: "1.15" },
  "typography-lineheight-s": { css: "1.25", js: "1.25" },
  "typography-lineheight-m": { css: "1.35", js: "1.35" },
  "typography-letterspacing-wide": { css: "0.02em", js: "0.02em" },
  "typography-overline-default-texttransform": {
    css: "uppercase",
    js: "uppercase",
  },
  "color-brand-accent-subtle": {
    css: "light-dark(#c2bfcb, #433a65)",
    js: "#c2bfcb",
  },
  "color-brand-neutral-strong": {
    css: "light-dark(#767676, #767676)",
    js: "#767676",
  },
  "color-brand-neutral-subtle": {
    css: "light-dark(#dedede, #dedede)",
    js: "#dedede",
  },
  "color-datavisualization-category-3": {
    css: "light-dark(#fbc774, #fbc774)",
    js: "#fbc774",
  },
  "color-interaction-neutral-strong-default": {
    css: "light-dark(#767676, #767676)",
    js: "#767676",
  },
  "color-interaction-neutral-strong-highlight": {
    css: "light-dark(#656565, #656565)",
    js: "#656565",
  },
  "color-interaction-neutral-strong-pressed": {
    css: "light-dark(#595959, #595959)",
    js: "#595959",
  },
};

export default values;
