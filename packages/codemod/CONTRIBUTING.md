# Contributing

See the repo's [CONTRIBUTING.md](../../CONTRIBUTING.md) for the general workflow. This file covers the codemod itself.

<details>
  <summary>Table of Contents</summary>

- [Test](#test)
- [How it's built](#how-its-built)
  - [Adding a job](#adding-a-job)
- [Adding a component codemod](#adding-a-component-codemod)
  - [1. Map the API](#1-map-the-api)
  - [2. Write the script](#2-write-the-script)
  - [3. Register it](#3-register-it)
  - [4. Test it](#4-test-it)
  - [5. Document it](#5-document-it)

</details>

## Test

```sh
npm test -w @sikt/sd3-codemod
```

- `src/*.test.mjs` are unit tests (`node --test`). Some of them check the codemod against the token and component packages in this repo, so they fail when those packages change:
  - `src/tokens.test.mjs` checks that every SDS token has an entry in `src/tokens.ts`, that every target exists in SD3, and that `src/token-values.ts` matches `@sikt/sds-tokens`.
  - `src/classes.test.mjs` checks that every class in `scripts/classes/map.ts` exists in SDS and every target in SD3.
  - `src/dependencies.test.mjs` checks the SD3 versions in `scripts/dependencies.ts` against this repo.
- `tests/<job>/<language>/<case>/{input,expected}.*` are [jssg](https://docs.codemod.com/jssg/testing) fixtures, run by the `test:<job>` scripts in `package.json`. They're excluded from lint and Prettier, so keep them byte-exact. Add `-u` to a `codemod jssg test` command to write the actual output to `expected.*`, then review the diff.
- `codemod jssg test` can't pass `--param`, so test param-dependent behavior, like `--param unmapped=value`, with unit tests on the pure functions.
- Try a change on a real project before you release it, see [README.md](./README.md#usage). Run it from that project with `-w <path to this folder>`.

## How it's built

- [`workflow.yaml`](./workflow.yaml) has one node per job: `tokens` → `classes` → `icons` → `logo` → `components`. Each node's steps only run when `params.job` is `"all"` or the job's name. Steps in a node run in order, and each step sees what the steps before it wrote.
- A step runs one script on one language: `css`, `html` (also Vue, Astro and Svelte) or `tsx` (all JS/TS). A script exports a jssg `Codemod` that gets one file and returns the new text, or `null` for no change.
- `scripts/<job>.ts` or `scripts/<job>/` hold a job's scripts.
- `scripts/shared.ts` has helpers for every job: `warn()` for `[sd3-codemod] file:line` warnings, `lineAt()`, `location()`, and `removeStylesheets()`.
- `scripts/jsx.ts` has the JSX helpers: `attrsOf()`, `literal()`, `asChild()`, `openTag()`, `quoteAttr()`, `tagsNamed()`, `removeStylesheetImports()`, `importsFromSd3()` and `warnOtherUses()`.
- A job that replaces SDS packages lists them in `PACKAGES` in [`scripts/dependencies.ts`](./scripts/dependencies.ts) and ends with a `package.json` step that runs `scripts/<job>/dependencies.ts`.

### Adding a job

1. Add a node to `workflow.yaml` in the right place in the chain, and update the `depends_on` of the node after it. Give every step `if: params.job == "all" || params.job == "<job>"`.
2. Add the job's name to the `job` param description.
3. Add a `test:<job>` script, and add it to `test`.
4. Add the job to the Jobs table in the README, with a section of its own.

## Adding a component codemod

Component codemods live in the `components` job. Each SDS component package gets one script, `scripts/components/<component>.ts`, which runs as a JS/TS step. [`scripts/components/notification.ts`](./scripts/components/notification.ts) is a short example to start from. [`scripts/components/button.ts`](./scripts/components/button.ts) shows icons, subcomponents (`Button.Group`) and wrapping one element in another.

### 1. Map the API

Compare the SDS package (`packages/<component>`) with the SD3 component (`packages/design-system/src/<Component>`) and write down:

- the exports and what they become, including types such as `ButtonProps`
- each prop and value, and the defaults on both sides. When the defaults differ, write the SDS default out explicitly, the way a Button without a `variant` gets `variant="secondary"` and a Notification gets `variant="info"`.
- children, subcomponents (`Button.Icon`) and props that turn into children (`count` → Badge children)
- what has no SD3 equivalent. These stay and get a warning.

Agree on mappings that are a judgment call with design before you build them.

### 2. Write the script

`scripts/components/<component>.ts`:

```ts
import type { Codemod, Edit, SgRoot } from "codemod:ast-grep";
import type TSX from "codemod:ast-grep/langs/tsx";
import { attrsOf, removeStylesheetImports, tagsNamed, TO } from "../jsx.ts";
import { location, warn } from "../shared.ts";

const FROM = "@sikt/sds-<component>";

function migrate(root: SgRoot<TSX>): string | null {
  const rootNode = root.root();
  // `import "@sikt/sds-<component>/dist/index.css"` goes, SD3 styles come with the design system.
  const edits: Edit[] = removeStylesheetImports(root, FROM);
  // 1. Rewrite `import { X } from FROM` to `TO`. Keep aliases, warn about exports without an equivalent.
  // 2. For each `tagsNamed(root, localName)`: read `attrsOf(tag)`, push edits for the new tag.
  // 3. `warnOtherUses()` for the component used outside JSX.
  edits.sort((a, b) => a.startPos - b.startPos);
  return edits.length ? rootNode.commitEdits(edits) : null;
}

const codemod: Codemod<TSX> = (root) => Promise.resolve(migrate(root));

export default codemod;
```

Rules the existing scripts follow:

- **Only touch imports from the SDS package.** Find the component's local name through its import (`Button as SdsButton`) and match JSX by that name, never by a hard-coded one.
- **Edit tags, not whole elements.** Replace the opening and closing tag so components nested inside, which other steps migrate, stay untouched. Replace the whole element only when its children are plain text, as for icon-only buttons.
- **Warn instead of guessing.** For a `{...spread}`, a dynamic value (`variant={x}`) or anything without an SD3 equivalent, call `warn()` with the `file:line`, say what to do, and leave the element as it is. `literal()` returns `null` for dynamic values.
- **Don't import twice.** When the step uses something another step may already have imported from SD3, check `importsFromSd3()` first. Button adds `Badge` for `Badge.Position`, and Notification reuses it.
- **Formatting.** Rewritten tags end up on one line, so the README tells users to run Prettier afterwards.

### 3. Register it

1. `workflow.yaml`: add a JS/TS step to the `components` node, in alphabetical order among the component steps, before the "Remove stylesheet imports" steps. Add `<component>` to the `component` param's description too:

   ```yaml
   - name: <Component> (JS/TS)
     if: (params.job == "all" || params.job == "components") && (params.component == "all" || params.component == "<component>")
     js-ast-grep:
       js_file: scripts/components/<component>.ts
       language: tsx
       include: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"]
       exclude: ["**/node_modules/**", "**/dist/**"]
   ```

   When a step builds on another component's output, order matters: Notification runs after Button because it migrates the `<Notification>` that Button moved into `Badge.Position`.

2. `scripts/components/css.ts`: add `<component>: ["<package>"]` to `PACKAGES` and the package to the default list, so its stylesheet imports are removed and markup files flag its imports. A package with components the codemod leaves goes in `SHARED` too: its stylesheet then stays while anything still imports from it.
3. `scripts/dependencies.ts`: add `@sikt/sds-<package>` to `PACKAGES.components.from`, so the `package.json` step swaps it for `@sikt/sd3-design-system`. It stays, with a warning, while any file still uses it.
4. `scripts/components/manual.ts`: if the package is in `MANUAL`, remove it, so it's no longer flagged as having no codemod.

### 4. Test it

1. Add fixtures in `tests/components/<component>/<case>/{input,expected}.tsx`. Cover at least:
   - **imports:** an alias, an export without an equivalent, a type import
   - **props:** every mapped value and every default that changes
   - **children and subcomponents**, if the API has any
   - **untouched:** a spread, a dynamic value and a prop without an equivalent, with `expected` equal to `input`
2. Add the stylesheet to `tests/components/css/import-css` and `tests/components/html/link`.
3. Add `codemod jssg test -l tsx scripts/components/<component>.ts tests/components/<component> --disable-analytics` to `test:components` in `package.json`.

### 5. Document it

Add a `#### <Component> (`@sikt/sds-<component>`)` section to the README's `components` section, with a SDS → SD3 table and the list of warnings. Add the package to the `components` row of the `package.json` table.

Leftover `sds-<component>` class names in the user's code, such as in overrides, are reported by the `classes` job. You don't need to handle them here.
