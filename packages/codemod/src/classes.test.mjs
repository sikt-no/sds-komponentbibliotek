import { test } from "node:test";
import assert from "node:assert/strict";
import { sdsClasses } from "../scripts/classes.ts";

test("sdsClasses flags class names, not tokens or packages", () => {
  const names = (t) => sdsClasses(t).map((m) => m.name);
  assert.deepEqual(names(".sds-button {"), ["sds-button"]);
  assert.deepEqual(names(".sds-card__title"), ["sds-card__title"]);
  assert.deepEqual(names('class="a sds-button"'), ["sds-button"]);
  assert.deepEqual(names('clsx("sds-icon")'), ["sds-icon"]);
  assert.deepEqual(names('querySelector(".sds-figure")'), ["sds-figure"]);
  assert.deepEqual(names("var(--sds-color-x)"), []);
  assert.deepEqual(names('import "@sikt/sds-button"'), []);
});
