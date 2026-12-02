import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PACKAGES, rewrite } from "../scripts/dependencies.ts";

const DIRS = {
  "@sikt/sd3-design-tokens": "design-tokens",
  "@sikt/sd3-design-system": "design-system",
  "@sikt/sd3-sikt-logo": "sikt-logo",
};

test("SD3 versions match this repo's packages", () => {
  for (const { to, version } of Object.values(PACKAGES)) {
    const pkg = JSON.parse(
      readFileSync(new URL(`../../${DIRS[to]}/package.json`, import.meta.url)),
    );
    assert.equal(pkg.name, to);
    assert.equal(
      version,
      `^${pkg.version}`,
      `bump ${to} in scripts/dependencies.ts`,
    );
  }
});

const input = `{
    "name": "app",
    "dependencies": {
        "@sikt/sds-button": "^4.6.2",
        "@sikt/sds-logo": "^2.2.3",
        "@sikt/sds-notification": "^3.0.0",
        "react": "^19.0.0"
    }
}
`;

test("swaps a job's SDS packages for SD3, keeps others, indent and sorting", () => {
  const { text, kept } = rewrite(input, PACKAGES.components, () => null);
  assert.deepEqual(kept, []);
  assert.equal(
    text,
    `{
    "name": "app",
    "dependencies": {
        "@sikt/sd3-design-system": "^0.5.0",
        "@sikt/sds-logo": "^2.2.3",
        "react": "^19.0.0"
    }
}
`,
  );
});

test("keeps a package that is still used, still adds SD3", () => {
  const { text, kept } = rewrite(input, PACKAGES.components, (name) =>
    name === "@sikt/sds-button" ? "src/App.tsx" : null,
  );
  assert.deepEqual(kept, [{ name: "@sikt/sds-button", file: "src/App.tsx" }]);
  const deps = JSON.parse(text).dependencies;
  assert.ok("@sikt/sds-button" in deps);
  assert.ok(!("@sikt/sds-notification" in deps));
  assert.equal(deps["@sikt/sd3-design-system"], "^0.5.0");
  assert.equal(deps["@sikt/sds-logo"], "^2.2.3", "other jobs untouched");
});

test("leaves package.json without SDS packages unchanged", () => {
  const text = '{ "dependencies": { "react": "^19.0.0" } }';
  assert.equal(rewrite(text, PACKAGES.logo, () => null).text, text);
});
