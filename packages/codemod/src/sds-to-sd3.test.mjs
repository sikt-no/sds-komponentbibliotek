import { test } from "node:test";
import assert from "node:assert/strict";
import sds from "@sikt/sds-tokens";
import sd3 from "@sikt/sd3-design-tokens";
import map from "./sds-to-sd3.ts";

const paths = (tree, out = []) => {
  for (const v of Object.values(tree)) {
    if (v && typeof v === "object") {
      if (Array.isArray(v.path) && "$value" in v) out.push(v.path);
      else paths(v, out);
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
