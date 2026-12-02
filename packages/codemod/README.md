# `@sikt/sd3-codemod`

[Codemod CLI](https://docs.codemod.com) package that migrates a project from SDS to SD3, the Sikt design system.

## Usage

Run from the root of the project you want to migrate, on a clean git tree:

```sh
npm i --no-save @sikt/sd3-codemod
npx codemod workflow run -w node_modules/@sikt/sd3-codemod
```

`--no-save` keeps `package.json` and the lockfile untouched, so the tree stays clean (the codemod refuses to run on uncommitted changes). The next `npm install` or `npm ci` removes the package again.

Add `--target <path>` to migrate only part of the project, or `--dry-run` to see which files would change without writing them.

Read the `[sd3-codemod]` warnings in the output. Each one points to a `file:line` that needs manual work.

## Jobs

By default every job runs. Add `--param job=<name>` to run just one:

```sh
npx codemod workflow run -w node_modules/@sikt/sd3-codemod --param job=classes
```

| Job                         | What                                                                     |
| --------------------------- | ------------------------------------------------------------------------ |
| [`tokens`](#tokens)         | Rewrites `@sikt/sds-tokens` to `@sikt/sd3-design-tokens`                 |
| [`components`](#components) | Rewrites SDS components to `@sikt/sd3-design-system`                     |
| [`logo`](#logo)             | Rewrites `@sikt/sds-logo` to `@sikt/sd3-sikt-logo`, component and assets |
| [`icons`](#icons)           | Removes `@sikt/sds-icons` stylesheet imports and warns about other uses  |
| [`classes`](#classes)       | Warns about every `sds-*` class name. Never writes files                 |

No job touches Tailwind utility classes or Svelte files.

### `package.json`

The `tokens`, `components` and `logo` jobs end by swapping their SDS packages for the SD3 package in every `package.json`, in the same section (`dependencies`, `devDependencies` and so on):

| Job          | Removes                                      | Adds                      |
| ------------ | -------------------------------------------- | ------------------------- |
| `tokens`     | `@sikt/sds-tokens`                           | `@sikt/sd3-design-tokens` |
| `components` | `@sikt/sds-button`, `@sikt/sds-notification` | `@sikt/sd3-design-system` |
| `logo`       | `@sikt/sds-logo`                             | `@sikt/sd3-sikt-logo`     |

An SDS package that's still used by a source file next to that `package.json` stays, with a warning. That's typically something the job told you to migrate manually. Run `npm install` (or your package manager's install) afterwards. A `--dry-run` shows the swap as if every use was migrated, because it doesn't write the migrated files first.

### `tokens`

| File types                             | What                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `css`, `pcss`, `scss`, `sass`          | `var(--sds-*)`, `--sds-*: …`, `@media (--sds-*)`, `@import`/`@use` paths, including in CSS Modules and comments        |
| `html`, `vue`, `astro`                 | Same as CSS inside `<style>`, `style=""` and other attributes                                                          |
| `js`, `jsx`, `mjs`, `cjs`, `ts`, `tsx` | Import/require paths, tokens inside strings and template literals, and `tokens.color.text.primary.$value` style chains |

`@sikt/sds-tokens/dist/css/tokens.css` becomes `@sikt/sd3-design-tokens/dist/css/index.css`. Other paths keep their file name.

[`src/tokens.ts`](./src/tokens.ts) maps each SDS token to an SD3 token path. Entries marked `≈` are semantic matches with a different value, so check them visually after migrating.

You get a warning for:

- Tokens without an SD3 equivalent (`null` in [`src/tokens.ts`](./src/tokens.ts)), such as the raw `fontsize-*` and `lineheight-*` scales. Use an SD3 role token instead.
- `tokens.tablet.css`, `tokens.desktop.css` and `color.dark` imports. SD3 isn't split by breakpoint or color scheme.
- Any other use of the JS tokens object: destructuring, passing it around, `keyof typeof tokens…`.

It leaves `--sds-*` properties that aren't tokens, such as a component's own custom properties, untouched.

#### Tokens without an SD3 equivalent

By default they stay as they are and you get a warning. Add `--param unmapped=value` to replace them with their SDS value instead, so nothing depends on `@sikt/sds-tokens` any more:

```sh
npx codemod workflow run -w node_modules/@sikt/sd3-codemod --param job=tokens --param unmapped=value
```

| Before                                          | After                                 |
| ----------------------------------------------- | ------------------------------------- |
| `font-size: var(--sds-typography-fontsize-100)` | `font-size: 0.75rem`                  |
| `color: var(--sds-color-brand-neutral-strong)`  | `color: light-dark(#767676, #767676)` |
| `tokens.typography.fontsize["100"].$value`      | `"12px"`                              |

- CSS gets the CSS value and JS gets the JS tokens object's value, as SDS did: `0.75rem` vs `12px`, and `light-dark()` vs the light color. `light-dark()` needs `color-scheme`, just like the SDS tokens.
- Each inlined value gives a warning with its `file:line`, so you can review it.
- `--sds-space-grid-max-width` is never inlined, because its value changes on desktop. Neither are uses outside `var()`, such as a `--sds-*: …` declaration.
- The values are in [`src/token-values.ts`](./src/token-values.ts).

### `components`

Rewrites SDS component usage in `js`, `jsx`, `mjs`, `cjs`, `ts` and `tsx` files to `@sikt/sd3-design-system`. It also removes the SDS component stylesheet imports (`import`, `@import`/`@use` and `<link>` in CSS, HTML, Vue and Astro), because SD3 styles come with the design system. Run Prettier afterwards: rewritten tags are put on one line.

#### Button (`@sikt/sds-button`)

| SDS                                                            | SD3                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `import { Button, ButtonGroup, ButtonLink, ButtonProps }`      | `import { Button, ButtonProps } from "@sikt/sd3-design-system"`. Aliases are kept                                        |
| no `variant`, `variant="subtle"`                               | `variant="secondary"`                                                                                                    |
| `variant="strong"`                                             | no `variant` (SD3 default `primary`)                                                                                     |
| `variant="transparent"`                                        | `variant="tertiary"`                                                                                                     |
| `variant="critical"`                                           | `theme="critical"`                                                                                                       |
| `variant="neutral"`                                            | `theme="neutral" variant="secondary"`                                                                                    |
| `variant="neutral-transparent"`                                | `theme="neutral" variant="tertiary"`                                                                                     |
| `size="default"`, `size="small"`                               | removed, `size="small"`                                                                                                  |
| `icon={X}`, `iconVariant="right"`                              | `{children}<Button.Icon>X</Button.Icon>`                                                                                 |
| `icon={X} iconVariant="left"`                                  | `<Button.Icon>X</Button.Icon>{children}`                                                                                 |
| `icon={X} iconVariant="only"`                                  | `<Button.Icon>X</Button.Icon>` only. Text children become `aria-label`                                                   |
| `<ButtonGroup>`                                                | `<Button.Group position="split">` (SD3 default is `right`)                                                               |
| `ButtonGroup variant="…"`                                      | `position="…"`                                                                                                           |
| `ButtonGroup orientation="vertical"`, `"horizontal"`, `"auto"` | `direction="vertical"`, removed, removed                                                                                 |
| `<ButtonLink href="…" …>`                                      | `<Button asChild …><a href="…" …>…</a></Button>`. Variant, size and icons map as for Button, other props go on the `<a>` |
| `<ButtonLink asChild …><Link …/></ButtonLink>`                 | `<Button asChild …><Link …/></Button>`, the child is kept as is                                                          |
| `notification={X}`                                             | `<Badge.Position>X<Button …>…</Button></Badge.Position>`. `X` is migrated by the Notification step                       |

You get a warning, and the element is left as is, for:

- `ButtonLink` with both `asChild` and `icon`. Put `<Button.Icon>` inside the child element.
- Dynamic `variant`, `size`, `iconVariant` and `orientation` values, and `{...spread}` props.
- Icon-only buttons without text children or `aria-label`.
- Other type imports such as `ButtonGroupProps` and `ButtonLinkProps`, and `ButtonGroup` used outside JSX.

#### Notification (`@sikt/sds-notification`)

| SDS                       | SD3                                                                       |
| ------------------------- | ------------------------------------------------------------------------- |
| `import { Notification }` | `import { Badge } from "@sikt/sd3-design-system"`. Aliases are kept       |
| no `variant`              | `variant="info"` (SD3 default is `brand`). Other variants keep their name |
| `count={n}`               | children: `<Badge …>{n}</Badge>`                                          |
| `maxCount={n}`            | `maxNumber={n}`                                                           |

You get a warning for `{...spread}` props that may set `count` or `maxCount`, `NotificationProps`, and `Notification` used outside JSX.

### `logo`

Renames `@sikt/sds-logo` to `@sikt/sd3-sikt-logo` in CSS, HTML/Vue/Astro and JS/TS files: the `Logo` import and asset paths such as `Logo.svg` and `Favicon-Light@180px.png`, whether they're in a `<link rel="icon">`, a `url()` or a build config string. It removes `@sikt/sds-logo` stylesheet imports, because the design system CSS includes the logo styles. Both packages export the same `Logo` component and ship assets with the same file names. The favicons have new artwork.

You get a warning for `<Logo productName="…">` with `variant` or `lang`. SDS ignored them, but SD3's `LogoProps` makes them a type error.

### `icons`

Placeholder until SD3 has an icon package. Removes `@sikt/sds-icons` stylesheet imports (`import`, `@import`/`@use` and `<link>`) and warns about every other `@sikt/sds-icons` import or path in CSS, HTML/Vue/Astro and JS/TS files.

### `classes`

Runs last, so it only flags what the other jobs left. Warns about every `sds-*` class name in `css`, `pcss`, `scss`, `sass`, `html`, `vue`, `astro`, `js`, `jsx`, `mjs`, `cjs`, `ts` and `tsx` files: in selectors, `class`/`className` and any other string. SDS components have no one-to-one SD3 replacement, so migrate each one manually.

## Contribute

```sh
npm test -w @sikt/sd3-codemod
```

Each job is a node in [`workflow.yaml`](./workflow.yaml) whose steps run only when `params.job` is `"all"` or the job's name. Its scripts live in `scripts/<job>.ts` or `scripts/<job>/`, and `scripts/shared.ts` holds the helpers every job uses, like `warn()`. A job that replaces SDS packages adds them to `PACKAGES` in [`scripts/dependencies.ts`](./scripts/dependencies.ts) and ends with a `package.json` step running `scripts/<job>/dependencies.ts`.

- `src/*.test.mjs` are unit tests. `src/dependencies.test.mjs` fails when an SD3 package version in `scripts/dependencies.ts` is behind this repo. `src/tokens.test.mjs` checks that every SDS token has an entry and that every target exists in SD3. It also checks `src/token-values.ts` against `@sikt/sds-tokens`. It fails when either token package changes.
- `tests/<job>/<language>/<case>/{input,expected}.*` are the [jssg](https://docs.codemod.com/jssg/testing) fixtures. They're excluded from lint and Prettier, so keep them byte-exact.
