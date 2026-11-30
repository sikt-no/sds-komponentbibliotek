# `@sikt/sd3-codemod`

[Codemod CLI](https://docs.codemod.com) package that migrates `@sikt/sds-tokens` to `@sikt/sd3-design-tokens`.

## Usage

Run from the root of the project you want to migrate, on a clean git tree:

```sh
npm i --no-save @sikt/sd3-codemod
npx codemod workflow run -w node_modules/@sikt/sd3-codemod
```

`--no-save` keeps `package.json` and the lockfile untouched, so the tree stays clean (the codemod refuses to run on uncommitted changes). The next `npm install` or `npm ci` removes the package again.

Add `--target <path>` to migrate only part of the project, or `--dry-run` to see which files would change without writing them.

Read the `[sd3-codemod]` warnings in the output. Each one points to a `file:line` that needs manual work.

## What it rewrites

| File types                             | What                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `css`, `pcss`, `scss`, `sass`          | `var(--sds-*)`, `--sds-*: …`, `@media (--sds-*)`, `@import`/`@use` paths, including in CSS Modules and comments        |
| `html`, `vue`, `astro`                 | Same as CSS inside `<style>`, `style=""` and other attributes                                                          |
| `js`, `jsx`, `mjs`, `cjs`, `ts`, `tsx` | Import/require paths, tokens inside strings and template literals, and `tokens.color.text.primary.$value` style chains |

`@sikt/sds-tokens/dist/css/tokens.css` becomes `@sikt/sd3-design-tokens/dist/css/index.css`. Other paths keep their file name.

## What it doesn't rewrite (you get a warning)

- Tokens without an SD3 equivalent (`null` in [`src/sds-to-sd3.ts`](./src/sds-to-sd3.ts)), such as the raw `fontsize-*` and `lineheight-*` scales. Use an SD3 role token instead.
- `tokens.tablet.css`, `tokens.desktop.css` and `color.dark` imports. SD3 isn't split by breakpoint or color scheme.
- Any other use of the JS tokens object: destructuring, passing it around, `keyof typeof tokens…`.

It doesn't touch:

- `--sds-*` properties that aren't tokens, such as a component's own custom properties
- SDS component class names
- Tailwind utility classes
- Svelte files

## Mapping

[`src/sds-to-sd3.ts`](./src/sds-to-sd3.ts) maps each SDS token to an SD3 token path. Entries marked `≈` are semantic matches with a different value, so check them visually after migrating.

## Contribute

```sh
npm test -w @sikt/sd3-codemod
```

- `src/sds-to-sd3.test.mjs` checks that every SDS token has an entry and that every target exists in SD3. It fails when either token package changes.
- `tests/<language>/<case>/{input,expected}.*` are the [jssg](https://docs.codemod.com/jssg/testing) fixtures. They're excluded from lint and Prettier, so keep them byte-exact.
