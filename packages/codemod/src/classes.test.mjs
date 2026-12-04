import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sdsClasses } from "../scripts/classes/flag.ts";

test("sdsClasses flags class names, not tokens or packages", () => {
  const names = (t) => sdsClasses(t).map((m) => m.name);
  assert.deepEqual(names(".sds-button {"), ["sds-button"]);
  assert.deepEqual(names(".sds-card__title"), ["sds-card__title"]);
  assert.deepEqual(names('class="a sds-button"'), ["sds-button"]);
  assert.deepEqual(names('clsx("sds-icon sds-icon--spinner")'), []);
  assert.deepEqual(names('querySelector(".sds-figure")'), ["sds-figure"]);
  assert.deepEqual(names("var(--sds-color-x)"), []);
  assert.deepEqual(names('import "@sikt/sds-button"'), []);
});

/** Full class names in nested SDS CSS: `.sds-typography { &-body { &--s {` → `sds-typography-body--s`. */
const sdsClassNames = (css) => {
  const names = new Set();
  const stack = [];
  for (const line of css.split("\n")) {
    const open = /^\s*([^{}]+?)\s*\{\s*$/.exec(line);
    if (open) {
      const selector = open[1].replace(/^&/, stack.at(-1) ?? "");
      stack.push(selector);
      const name = /^\.(sds-[\w-]+)$/.exec(selector)?.[1];
      if (name) names.add(name);
    } else if (/^\s*\}\s*$/.test(line)) stack.pop();
  }
  return names;
};

test("every mapped class exists in SDS, every target in SD3", async () => {
  const { MAP } = await import("../scripts/classes/map.ts");
  const read = (path) =>
    readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const sds =
    read("core/src/typography.css") + read("core/src/screen-reader.css");
  const sd3 = ["Heading", "Label", "Link", "Paragraph", "Span"]
    .map((c) =>
      read(`design-system/src/Typography/src/${c}/${c.toLowerCase()}.css`),
    )
    .concat(read("design-system/src/css/visually-hidden.css"))
    .join("");
  for (const [name, { classes, attrs }] of Object.entries(MAP)) {
    assert.ok(sdsClassNames(sds).has(name), `${name} is not an SDS class`);
    for (const c of classes) assert.ok(sd3.includes(c), `${name} → .${c}`);
    for (const [k, v] of Object.entries(attrs)) {
      const selector = v === "" ? `[${k}]` : `[${k}="${v}"]`;
      assert.ok(sd3.includes(selector), `${name} → ${selector}`);
    }
  }
});

test("migrateClasses keeps a class that only a conditional string has", async () => {
  const { migrateClasses } = await import("../scripts/classes/map.ts");
  // `big && "sds-typography-body--l"`: nothing else adds sd3-typography, so it must stay there.
  const only = migrateClasses([
    { text: "sds-typography-body--l", cond: ["big"] },
    { text: "x" },
  ]);
  assert.deepEqual(only.texts, ["sd3-typography", "x"]);
  assert.deepEqual(only.attrs, [
    ["data-variant", { expr: 'big ? "body" : undefined' }],
    ["data-size", { expr: 'big ? "lg" : undefined' }],
  ]);
  // A broader string already adds it: the conditional one becomes empty.
  const covered = migrateClasses([
    { text: "sds-typography-link--no-icon", cond: ["a", "noIcon"] },
    { text: "sds-typography-link", cond: ["a"] },
  ]);
  assert.deepEqual(covered.texts, ["", "sd3-typography"]);
  // Different values always applied are a conflict.
  assert.ok(
    "conflict" in
      migrateClasses([{ text: "sds-typography-body sds-typography-label" }]),
  );
});

test("negate", async () => {
  const { negate } = await import("../scripts/classes/map.ts");
  assert.equal(negate("a"), "!a");
  assert.equal(negate("props.a"), "!props.a");
  assert.equal(negate("!a"), "a");
  assert.equal(negate("a || b"), "!(a || b)");
});
