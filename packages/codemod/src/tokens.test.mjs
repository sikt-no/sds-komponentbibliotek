import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sds from "@sikt/sds-tokens";
import sd3 from "@sikt/sd3-design-tokens";
import map from "./tokens.ts";
import values from "./token-values.ts";
import { rewriteText } from "../scripts/tokens/shared.ts";

const paths = (tree, out = []) => {
  for (const v of Object.values(tree)) {
    if (v && typeof v === "object") {
      if (Array.isArray(v.path) && "$value" in v) out.push(v.path);
      else paths(v, out);
    }
  }
  return out;
};

/** Token objects (`{ path, $value }`) in the JS tokens tree. */
const jsTokens = (tree, out = []) => {
  for (const v of Object.values(tree)) {
    if (v && typeof v === "object") {
      if (Array.isArray(v.path) && "$value" in v) out.push(v);
      else jsTokens(v, out);
    }
  }
  return out;
};

test("every SDS token has an entry", () => {
  const missing = paths(sds)
    .map((p) => p.join("-").replaceAll("_", "-"))
    .filter((k) => !(k in map));
  assert.deepEqual(missing, []);
});

test("every entry is an SDS token", () => {
  const known = new Set(
    paths(sds).map((p) => p.join("-").replaceAll("_", "-")),
  );
  assert.deepEqual(
    Object.keys(map).filter((k) => !known.has(k)),
    [],
  );
});

test("every target is an SD3 token", () => {
  const known = new Set(paths(sd3).map((p) => p.join(".")));
  assert.deepEqual(
    Object.values(map).filter((v) => v !== null && !known.has(v)),
    [],
  );
});

// `--param unmapped=value`

const sdsCss = (file) =>
  readFileSync(
    new URL(
      `../../../node_modules/@sikt/sds-tokens/dist/css/${file}`,
      import.meta.url,
    ),
    "utf8",
  );
const cssValue = (css, name) =>
  css.match(new RegExp(`--sds-${name}:\\s*([^;]+);`))?.[1].trim();
const responsive = (name) =>
  ["tokens.tablet.css", "tokens.desktop.css"].some((f) =>
    cssValue(sdsCss(f), name),
  );

test("every unmapped token has an SDS value, unless it changes at a breakpoint", () => {
  const unmapped = Object.keys(map).filter((k) => map[k] === null);
  assert.deepEqual(
    unmapped.filter((k) => !(k in values) && !responsive(k)),
    [],
    "missing in src/token-values.ts",
  );
  assert.deepEqual(
    Object.keys(values).filter((k) => map[k] !== null || responsive(k)),
    [],
    "mapped or responsive, remove from src/token-values.ts",
  );
});

test("SDS values match @sikt/sds-tokens", () => {
  const css = sdsCss("tokens.css") + sdsCss("color.css");
  const js = Object.fromEntries(
    jsTokens(sds).map((t) => [t.path.join("-").replaceAll("_", "-"), t.$value]),
  );
  for (const [name, value] of Object.entries(values)) {
    assert.equal(value.css, cssValue(css, name), `${name} css`);
    assert.equal(value.js, js[name], `${name} js`);
  }
});

test("rewriteText inlines unmapped tokens only in value mode", () => {
  const where = () => "test";
  const css = [
    "a { font-size: var(--sds-typography-fontsize-100); }",
    "b { color: var(--sds-color-brand-neutral-strong, rgb(0 0 0)); }",
    "c { --sds-base-size-xxl: 1px; }",
    "d { max-width: var(--sds-space-grid-max-width); }",
    "e { gap: var(--sds-base-size-xs); }",
  ].join("\n");
  assert.equal(
    rewriteText(css, where, true),
    [
      "a { font-size: 0.75rem; }",
      "b { color: light-dark(#767676, #767676); }",
      "c { --sds-base-size-xxl: 1px; }",
      "d { max-width: var(--sds-space-grid-max-width); }",
      "e { gap: var(--sd3-space-component-200); }",
    ].join("\n"),
  );
  assert.ok(
    rewriteText(css, where).includes("var(--sds-typography-fontsize-100)"),
  );
});

test("rewriteText reports offsets in the original text", () => {
  const text = [
    "a { font-size: var(--sds-typography-fontsize-100); }",
    "b { gap: var(--sds-base-size-xs); }",
    "c { max-width: var(--sds-space-grid-max-width); }",
    '@import "@sikt/sds-tokens/dist/css/tokens.tablet.css";',
  ].join("\n");
  for (const inline of [false, true]) {
    const seen = [];
    rewriteText(text, (i) => (seen.push(i), "test"), inline);
    assert.ok(seen.length >= 3);
    for (const i of seen)
      assert.match(text.slice(i), /^(var\(--sds-|--sds-|@sikt\/sds-tokens)/);
  }
});
