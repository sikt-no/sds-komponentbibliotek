# `@sikt/sd3-codemod`

[Codemod CLI](https://docs.codemod.com) package that migrates a project from SDS to SD3, Sikt designsystem.

<details>
  <summary>Table of Contents</summary>

- [Usage](#usage)
  - [Options](#options)
- [Jobs](#jobs)
  - [Suggested order](#suggested-order)
  - [`package.json`](#packagejson)
  - [`tokens`](#tokens)
    - [Tokens without an SD3 equivalent](#tokens-without-an-sd3-equivalent)
  - [`classes`](#classes)
  - [`icons`](#icons)
  - [`logo`](#logo)
  - [`components`](#components)
    - [Breadcrumbs (`@sikt/sds-breadcrumbs`)](#breadcrumbs-siktsds-breadcrumbs)
    - [Button (`@sikt/sds-button`)](#button-siktsds-button)
    - [Card (`@sikt/sds-card`)](#card-siktsds-card)
    - [Checkbox (`@sikt/sds-checkbox`)](#checkbox-siktsds-checkbox)
    - [Chip (`@sikt/sds-chip`)](#chip-siktsds-chip)
    - [Details (`@sikt/sds-details`)](#details-siktsds-details)
    - [Footer (`@sikt/sds-footer`)](#footer-siktsds-footer)
    - [Form (`@sikt/sds-form`)](#form-siktsds-form)
    - [Header (`@sikt/sds-header`)](#header-siktsds-header)
    - [Input and TextArea (`@sikt/sds-input`)](#input-and-textarea-siktsds-input)
    - [List (`@sikt/sds-list`)](#list-siktsds-list)
    - [Message (`@sikt/sds-message`)](#message-siktsds-message)
    - [Notification (`@sikt/sds-notification`)](#notification-siktsds-notification)
    - [Pagination (`@sikt/sds-pagination`)](#pagination-siktsds-pagination)
    - [Radio (`@sikt/sds-radio`)](#radio-siktsds-radio)
    - [Select (`@sikt/sds-select`)](#select-siktsds-select)
    - [Table (`@sikt/sds-table`)](#table-siktsds-table)
    - [Tabs (`@sikt/sds-tabs`)](#tabs-siktsds-tabs)
    - [Tag (`@sikt/sds-tag`)](#tag-siktsds-tag)
    - [Toggle (`@sikt/sds-toggle`)](#toggle-siktsds-toggle)
    - [Typography (`@sikt/sds-core`)](#typography-siktsds-core)
- [Contribute](#contribute)

</details>

## Usage

Run from the root of the project you want to migrate, on a clean git tree:

```sh
npm i --no-save @sikt/sd3-codemod
npx codemod workflow run -w node_modules/@sikt/sd3-codemod
```

`--no-save` keeps `package.json` and the lockfile untouched, so the tree stays clean (the codemod refuses to run on uncommitted changes). The next `npm install` or `npm ci` removes the package again.

Read the `[sd3-codemod]` warnings in the output. Each one points to a `file:line` that needs manual work.

### Options

Add them after `-w node_modules/@sikt/sd3-codemod`:

- `--param job=<name>`: run only one job: `tokens`, `classes`, `icons`, `logo` or `components`. Default `all`. See [Jobs](#jobs).
- `--param component=<name>`: let the `components` job migrate only one component: `button`, `card`, `checkbox`, `chip`, `details`, `footer`, `form`, `header`, `input`, `list`, `message`, `notification`, `pagination`, `radio`, `select`, `tabs`, `tag`, `toggle` or `typography`. Default `all`, which also warns about the components that need manual migration. Stylesheet imports are only removed for that component, and `package.json` keeps the SDS packages that are still in use. See [`components`](#components).
- `--param unmapped=value`: let the `tokens` job replace tokens that have no SD3 equivalent with their SDS value. Default `keep`, which leaves them and warns. See [Tokens without an SD3 equivalent](#tokens-without-an-sd3-equivalent).
- `--target <path>`: migrate only part of the project. Default is the current directory.
- `--dry-run`: show which files would change without writing them. The `package.json` step can't see what the jobs would have migrated, see [`package.json`](#packagejson).
- `--allow-dirty`: run on a git tree with uncommitted changes. Leave it out if you can, so you can review and revert the codemod's changes on their own.

For example, only the tokens, with SDS values inlined:

```sh
npx codemod workflow run -w node_modules/@sikt/sd3-codemod --param job=tokens --param unmapped=value
```

## Jobs

Every job runs by default, in this order. Run just one with [`--param job=<name>`](#options).

| Job                         | What                                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [`tokens`](#tokens)         | Rewrites `@sikt/sds-tokens` to `@sikt/sd3-design-tokens`                                                     |
| [`classes`](#classes)       | Migrates typography and screen reader classes, warns about the rest                                          |
| [`icons`](#icons)           | Migrates `SpinnerIcon` to `Spinner`, removes `@sikt/sds-icons` stylesheet imports and warns about other uses |
| [`logo`](#logo)             | Rewrites `@sikt/sds-logo` to `@sikt/sd3-sikt-logo`, component and assets                                     |
| [`components`](#components) | Rewrites SDS components to `@sikt/sd3-design-system`                                                         |

No job touches Tailwind utility classes.

### Suggested order

To run the jobs one at a time with [`--param job=<name>`](#options), for example to review and commit each one on its own, run them in the same order as the default:

1. [`tokens`](#tokens)
2. [`classes`](#classes)
3. [`icons`](#icons)
4. [`logo`](#logo)
5. [`components`](#components)

### `package.json`

The `tokens`, `icons`, `logo` and `components` jobs end by swapping their SDS packages for the SD3 package in every `package.json`, in the same section (`dependencies`, `devDependencies` and so on):

| Job          | Removes                                                                                                                                                                                                                                                                                                                                                                                                                             | Adds                      |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `tokens`     | `@sikt/sds-tokens`                                                                                                                                                                                                                                                                                                                                                                                                                  | `@sikt/sd3-design-tokens` |
| `icons`      | `@sikt/sds-icons`                                                                                                                                                                                                                                                                                                                                                                                                                   | `@sikt/sd3-design-system` |
| `logo`       | `@sikt/sds-logo`                                                                                                                                                                                                                                                                                                                                                                                                                    | `@sikt/sd3-sikt-logo`     |
| `components` | `@sikt/sds-breadcrumbs`, `@sikt/sds-button`, `@sikt/sds-card`, `@sikt/sds-checkbox`, `@sikt/sds-chip`, `@sikt/sds-core`, `@sikt/sds-details`, `@sikt/sds-footer`, `@sikt/sds-form`, `@sikt/sds-header`, `@sikt/sds-input`, `@sikt/sds-list`, `@sikt/sds-message`, `@sikt/sds-notification`, `@sikt/sds-pagination`, `@sikt/sds-radio`, `@sikt/sds-select`, `@sikt/sds-table`, `@sikt/sds-tabs`, `@sikt/sds-tag`, `@sikt/sds-toggle` | `@sikt/sd3-design-system` |

An SDS package that's still used by a source file next to that `package.json` stays, with a warning. That's typically something the job told you to migrate manually. Run `npm install` (or your package manager's install) afterwards. A `--dry-run` shows the swap as if every use was migrated, because it doesn't write the migrated files first.

### `tokens`

| File types                             | What                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `css`, `pcss`, `scss`, `sass`          | `var(--sds-*)`, `--sds-*: …`, `@media (--sds-*)`, `@import`/`@use` paths, including in CSS Modules and comments        |
| `html`, `vue`, `astro`, `svelte`       | Same as CSS inside `<style>`, `style=""` and other attributes                                                          |
| `js`, `jsx`, `mjs`, `cjs`, `ts`, `tsx` | Import/require paths, tokens inside strings and template literals, and `tokens.color.text.primary.$value` style chains |

`@sikt/sds-tokens/dist/css/tokens.css` becomes `@sikt/sd3-design-tokens/dist/css/index.css`. Other paths keep their file name.

[`src/tokens.ts`](./src/tokens.ts) maps each SDS token to an SD3 token path. Entries marked `≈` are semantic matches with a different value, so check them visually after migrating.

You get a warning for:

- Tokens without an SD3 equivalent (`null` in [`src/tokens.ts`](./src/tokens.ts)), such as some of the raw `fontsize-*` and `lineheight-*` scales. Use an SD3 role token instead.
- `tokens.tablet.css`, `tokens.desktop.css` and `color.dark` imports. SD3 isn't split by breakpoint or color scheme.
- Any other use of the JS tokens object: destructuring, passing it around, `keyof typeof tokens…`.

It leaves `--sds-*` properties that aren't tokens, such as a component's own custom properties, untouched.

#### Tokens without an SD3 equivalent

By default they stay as they are and you get a warning. With [`--param unmapped=value`](#options) they're replaced with their SDS value instead, so nothing depends on `@sikt/sds-tokens` any more:

| Before                                          | After                                 |
| ----------------------------------------------- | ------------------------------------- |
| `font-size: var(--sds-typography-fontsize-100)` | `font-size: 0.75rem`                  |
| `color: var(--sds-color-brand-neutral-strong)`  | `color: light-dark(#767676, #767676)` |
| `tokens.typography.fontsize["100"].$value`      | `"12px"`                              |

- CSS gets the CSS value and JS gets the JS tokens object's value, as SDS did: `0.75rem` vs `12px`, and `light-dark()` vs the light color. `light-dark()` needs `color-scheme`, just like the SDS tokens.
- Each inlined value gives a warning with its `file:line`, so you can review it.
- `--sds-space-grid-max-width` is never inlined, because its value changes on desktop. Neither are uses outside `var()`, such as a `--sds-*: …` declaration.
- The values are in [`src/token-values.ts`](./src/token-values.ts).

### `classes`

Runs right after `tokens`. First it migrates the SDS typography and screen reader classes from `@sikt/sds-core` to SD3: one `sd3-typography` class plus data attributes, as `src/Typography` in `@sikt/sd3-design-system` renders them.

| SDS                                                        | SD3                                                                                |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `sds-typography-editorial-headline--{xxs,xs,s,m,l,xl,xxl}` | `sd3-typography` `data-variant="editorial"` `data-size="{xxs,xs,sm,md,lg,xl,xxl}"` |
| `sds-typography-application-headline--…`                   | same with `data-variant="application"`                                             |
| `sds-typography-body`, `--s`, `--l`, `--xl`                | `data-variant="body"` `data-size="md"`, `sm`, `lg`, `xl`                           |
| `sds-typography-label`, `--l`                              | `data-variant="label"`, plus `data-size="lg"`                                      |
| `sds-typography-overline`                                  | `data-variant="overline"`                                                          |
| `sds-typography-link`, `--external`, `--no-icon`           | `data-variant="link"`, plus `data-is="external"` or `data-is="hide-icon"`          |
| `sds-typography-link__icon`, `--left`, `--right`           | `data-part="icon"`, no class. SD3 places the icon by DOM order                     |
| `sds-screen-reader-only`, `--focusable`                    | `sd3-visually-hidden`, plus `data-focusable`                                       |

- **Markup** (`class="…"` in HTML, Vue, Astro and Svelte, `className` or `class` in JSX): the classes are replaced and the data attributes added to the same element. `<p class="sds-typography-body--l">` becomes `<p class="sd3-typography" data-variant="body" data-size="lg">`.
- **Class expressions in JSX** are followed: `className={"…"}`, templates (`` `sds-typography-link ${x}` ``), calls like `clsx(…)` including objects (`{ "sds-…": cond }`), `cond && "…"`, ternaries, and a `const` declared once in the same component (`const classes = clsx(…)` used as `className={classes}`). A class string or object property that ends up empty is removed.
- **Conditional classes** keep their condition on the data attribute:

  ```tsx
  className={clsx("sds-typography-link", noIcon && "sds-typography-link--no-icon")}
  // becomes
  className={clsx("sd3-typography")} data-variant="link" data-is={noIcon ? "hide-icon" : undefined}
  ```

- **Class helpers**, functions that return classes, like `const getMenuLinkClassName = (…) => clsx(…, "sds-typography-link")`: the data attributes go on every element that uses it as `className={getMenuLinkClassName(…)}`, in the same file or one that imports it from a relative path. The helper then returns SD3 classes. You get a warning at the helper, because uses the codemod can't see, such as through a package import or another prop, don't get the attributes. Helpers with conditional SDS classes are flagged, since their conditions use the helper's own parameters.
- **HTML in JS strings**, like `'<a class="sds-typography-link">'`: `class="…"` is migrated and the data attributes are added right after it in the same string.
- **CSS selectors**, also in `<style>` and strings like `querySelector(".sds-…")`: `.sds-typography-body--s` becomes `.sd3-typography[data-variant="body"][data-size="sm"]`.
- **Left as they are and flagged**, with the rest of that element's classes: classes from a prop, a `let`, an unknown function or `||`, classes joined to an expression (`` `sds-typography-body--${size}` ``) and Vue `:class`. `sds-screen-reader-only` is still renamed anywhere.
- **Warnings** for an element whose classes need two different values for one attribute under the same condition, such as `body` and `label`, or that already has one of the data attributes.
- **No SD3 equivalent**, so flagged: `--strong`, `--code`, `--quote`, `--tabular-nums`, `--color-*`, `sds-typography-blockquote` and `sds-typography-link--navigation`.

Then it warns about every `sds-*` class name left in `css`, `pcss`, `scss`, `sass`, `html`, `vue`, `astro`, `svelte`, `js`, `jsx`, `mjs`, `cjs`, `ts` and `tsx` files: in selectors, `class`/`className` and any other string. SDS components have no one-to-one SD3 replacement, so migrate each one manually.

### `icons`

Rewrites `SpinnerIcon` from `@sikt/sds-icons` to `Spinner` from `@sikt/sd3-design-system` in JS/TS files. The props are the same, so only the import and the name change (`Sd3Spinner` if the file already has a `Spinner`). The rest of the job is a placeholder until SD3 has an icon package: it removes `@sikt/sds-icons` stylesheet imports (`import`, `@import`/`@use` and `<link>`) and warns about every other `@sikt/sds-icons` import or path in CSS, HTML/Vue/Astro/Svelte and JS/TS files.

### `logo`

Renames `@sikt/sds-logo` to `@sikt/sd3-sikt-logo` in CSS, HTML/Vue/Astro/Svelte and JS/TS files: the `Logo` import and asset paths such as `Logo.svg` and `Favicon-Light@180px.png`, whether they're in a `<link rel="icon">`, a `url()` or a build config string. It removes `@sikt/sds-logo` stylesheet imports, because the design system CSS includes the logo styles. Both packages export the same `Logo` component and ship assets with the same file names. The favicons have new artwork.

You get a warning for `<Logo productName="…">` with `variant` or `lang`. SDS ignored them, but SD3's `LogoProps` makes them a type error.

### `components`

Rewrites SDS component usage in `js`, `jsx`, `mjs`, `cjs`, `ts` and `tsx` files to `@sikt/sd3-design-system`. It also removes the SDS component stylesheet imports (`import`, `@import`/`@use` and `<link>` in CSS, HTML, Vue, Astro and Svelte), because SD3 styles come with the design system. Components imported in those markup files, such as React islands in Astro, are not rewritten: it warns about each import from a migrated SDS package there (see the list below) so you can migrate them by hand. Run Prettier afterwards: rewritten tags are put on one line.

These SDS components have no SD3 migration yet: Combobox, FilterList, InputFile and Section. These have no codemod yet, so migrate them manually: Dialog, InputDatepicker, InputDaterangepicker, Popover and ProgressIndicator. The job warns about every import or path of their packages in JS/TS, CSS and markup files. Their packages are left in `package.json`.

We recommend migrating one component at a time, with `--param component=<name>`:

```sh
npx codemod workflow run -w node_modules/@sikt/sd3-codemod --param job=components --param component=button
```

Several components change their API, not just their name, so each one needs a review: go through the warnings, check the diff, run Prettier, your type checker and tests, and commit before you run the next one. That keeps each change small enough to review, and easy to revert on its own.

#### Breadcrumbs (`@sikt/sds-breadcrumbs`)

SDS `BreadcrumbItem` becomes SD3 `Breadcrumbs.Item`, which renders the link itself. If the file already has a `Breadcrumbs` that isn't an SDS one, SD3 `Breadcrumbs` is imported as `Sd3Breadcrumbs`.

```tsx
<Breadcrumbs aria-label="Navigasjonssti">
  <BreadcrumbItem>
    <a href="/1">Level 1</a>
  </BreadcrumbItem>
  <BreadcrumbItem>
    <NextLink href="/2">Level 2</NextLink>
  </BreadcrumbItem>
  <BreadcrumbItem>Current page</BreadcrumbItem>
</Breadcrumbs>
// →
<Breadcrumbs aria-label="Navigasjonssti">
  <Breadcrumbs.Item href="/1">Level 1</Breadcrumbs.Item>
  <Breadcrumbs.Item asChild>
    <NextLink href="/2">Level 2</NextLink>
  </Breadcrumbs.Item>
  <Breadcrumbs.Item>Current page</Breadcrumbs.Item>
</Breadcrumbs>
```

| SDS                                       | SD3                                                       |
| ----------------------------------------- | --------------------------------------------------------- |
| `Breadcrumbs`                             | `Breadcrumbs`                                             |
| `<BreadcrumbItem><a …>`                   | `<Breadcrumbs.Item …>`, the `<a>` props move to the item  |
| `<BreadcrumbItem><Component …>`           | `<Breadcrumbs.Item asChild><Component …>`, with a warning |
| `<BreadcrumbItem>text</BreadcrumbItem>`   | `<Breadcrumbs.Item>text</Breadcrumbs.Item>`               |
| `BreadcrumbsProps`, `BreadcrumbItemProps` | `BreadcrumbsProps`, `BreadcrumbsItemProps`                |

- SD3 sets `aria-current="page"` on the last item, so `aria-current="page"` is removed from the links.
- Props on `BreadcrumbItem` were on the `<li>`, they're now on the link or text, with a warning. `BreadcrumbItemProps` gets a warning for the same reason.
- An item with more than one link or text, or whose `<a>` sets a prop the item also sets, is renamed and flagged.

The `@sikt/sds-breadcrumbs` stylesheet import is removed.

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
- Dynamic `variant`, `size`, `iconVariant` and `orientation` values, and `{...spread}` props. A `ButtonLink` or `ButtonGroup` with `{...spread}` is renamed to `Button` or `Button.Group`, its props are left as they are.
- Icon-only buttons without text children or `aria-label`.
- Other type imports such as `ButtonGroupProps`, and `ButtonGroup` used outside JSX.

`ButtonLinkProps` becomes SD3 `ButtonProps` under the same name, with a warning: SD3 `ButtonProps` has no `href` or other anchor props.

#### Card (`@sikt/sds-card`)

SDS `Card` rendered its image, texts and call to action from props, SD3 `Card` takes them as children. The texts get the SD3 typography of the SDS classes:

```tsx
<Card image={<img src="/a.jpg" alt="" />} overlineText="News" headingLevel="h2" headingText="Title"
  leadText="Lead" callToAction={<a href="/more">Read more</a>}>
  <p>Body</p>
</Card>
// →
<Card>
  <Card.Image><img src="/a.jpg" alt="" /></Card.Image>
  <Card.Content>
    <Span variant="overline">News</Span>
    <Heading2 variant="editorial" size="xs">Title</Heading2>
    <Paragraph size="xl">Lead</Paragraph>
    <p>Body</p>
    <a href="/more">Read more</a>
  </Card.Content>
</Card>
```

- `headingLevel` picks `Heading1` to `Heading6`, `Heading3` without it as in SDS. A dynamic `headingLevel` becomes `Heading3`, with a warning.
- A dynamic `overlineText` or `leadText` renders only when it's set, as in SDS.
- SDS `Card` was a `<section>` labelled by its heading, SD3 `Card` is a `<div>`. Wrap it in a `<section>` if it should stay a landmark.
- `CardProps` moves to SD3 with a warning.

`{...spread}` props are flagged. The `@sikt/sds-card` stylesheet import is removed.

#### Checkbox (`@sikt/sds-checkbox`)

| SDS                                  | SD3                                                                                                                          |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `<CheckboxInput label="…" />`        | `<Checkbox>…</Checkbox>`                                                                                                     |
| `error`, `error={x}`                 | `aria-invalid`, `aria-invalid={x}`. `error={false}` is dropped                                                               |
| `onChange={(event, isChecked) => …}` | `onChange={(event) => { const isChecked = event.target.checked; … }}`, other handlers are called with `event.target.checked` |
| `CheckboxInputProps`                 | `CheckboxProps`, imported under the SDS name, with a warning                                                                 |

`checked`, `indeterminate`, `name`, `value` and `disabled` are kept. SD3 `Checkbox` requires a label as children, so a `CheckboxInput` with only `aria-label` or `aria-labelledby` is flagged. `{...spread}` props are flagged too. The `@sikt/sds-checkbox` stylesheet import is removed.

#### Chip (`@sikt/sds-chip`)

| SDS                    | SD3                                            |
| ---------------------- | ---------------------------------------------- |
| `<ChipToggle checked>` | `<FilterChip pressed>`                         |
| `<ChipButton>`         | `<InputChip>`                                  |
| `ChipToggleProps`      | `FilterChipProps`, imported under the SDS name |
| `ChipButtonProps`      | `InputChipProps`, imported under the SDS name  |

The other props are kept. `InputChip` shows a close icon where `ChipButton` showed a plus. A `type` prop is flagged, because the SD3 chips are always `type="button"` and don't take one, and so are `{...spread}` props. The `@sikt/sds-chip` stylesheet import is removed.

#### Details (`@sikt/sds-details`)

| SDS                                | SD3                                                                                           |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `<Details summary="…">…</Details>` | `<Details><Details.Summary>…</Details.Summary><Details.Content>…</Details.Content></Details>` |
| `size="large"`, the SDS default    | No `size`: `standard` is the SD3 default                                                      |
| `size="small"`                     | `size="compact"`                                                                              |

`name`, `open` and the other native `<details>` props are kept. `DetailsProps` moves to SD3 with a warning, because it has no `summary` and other sizes. A dynamic `size` and `{...spread}` props are flagged. The `@sikt/sds-details` stylesheet import is removed.

#### Footer (`@sikt/sds-footer`)

SDS `Footer` rendered the Sikt logo itself, SD3 `Footer` takes it as a child:

| SDS                  | SD3                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------- |
| `<Footer>…</Footer>` | `<Footer><Footer.Link href="//sikt.no"><Footer.Logo /></Footer.Link>…</Footer>`     |
| `lang="en"`          | `<Footer.Logo lang="en" />`                                                         |
| `logoHref="/"`       | `<Footer.Link href="/">`                                                            |
| `logoHref=""`        | `<Footer.Logo />` without a link                                                    |
| `logoHref={href}`    | `{href ? <Footer.Link href={href}><Footer.Logo /></Footer.Link> : <Footer.Logo />}` |
| `FooterProps`        | `FooterProps`, with a warning                                                       |

`{...spread}` props are flagged. The `@sikt/sds-footer` stylesheet import is removed.

#### Form (`@sikt/sds-form`)

For custom form controls built on the SDS form parts. The children are kept as they are.

| SDS                                                                       | SD3                                                                                                                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `<FormField label htmlFor helpText errorText postLabelSlot>…</FormField>` | `<Field id={htmlFor}><Field.Label /> {postLabelSlot} <Field.Description /> <Field.ValidationMessage />…</Field>`                       |
| `<Fieldset legend helpText errorText>…</Fieldset>`                        | `<Fieldset><Fieldset.Legend /><Fieldset.Description /><Fieldset.ValidationMessage /><Fieldset.Content>…</Fieldset.Content></Fieldset>` |
| `<HelpText>`, `<HelpText error>`, `<HelpText error={x}>`                  | `<InlineMessage variant="info">`, `variant="critical"`, `variant={x ? "critical" : "info"}`                                            |
| `<Label htmlFor text>…</Label>`                                           | `<Label asChild><label htmlFor>{text}…</label></Label>`                                                                                |
| `FormFieldProps`, `FieldsetProps`, `HelpTextProps`, `LabelProps`          | `FieldProps`, `FieldsetProps`, `InlineMessageProps`, `LabelProps`, under the SDS names, with a warning                                 |

- A dynamic `helpText` or `errorText` renders only when it's set, as in SDS.
- SD3 `Field` names the help and error text `${id}-description` and `${id}-validation`. `helpTextId` and `errorTextId` are dropped with a warning, so update `aria-describedby` and `aria-errormessage` on the control.
- SDS `Fieldset` passed `name` to the checkboxes inside it, SD3 `Fieldset` doesn't, so a `name` is flagged.
- SD3 `Label` has no error style, so `error` on a `Label` is dropped with a warning.
- `useFieldset` and `FieldsetState` have no SD3 equivalent. They stay on `@sikt/sds-form` and are flagged.

`{...spread}` props are flagged. The `@sikt/sds-form` stylesheet import is removed.

#### Header (`@sikt/sds-header`)

SDS `Header` rendered the skip link, logo and slots from props, SD3 `Header` takes them as children:

```tsx
<Header logoText="FS Admin" logoLink={<NextLink href="/" />} leftSlot={<MenuButton />}
  rightSlot={<LoginButton />} applicationStatus={status}>
  <a href="/a">A</a>
</Header>
// →
<Header>
  <Header.SkipLink href="#main">Gå til innhold</Header.SkipLink>
  <Header.Content>
    <Header.LogoLink asChild><NextLink href="/"><Header.Logo productName="FS Admin" /></NextLink></Header.LogoLink>
    <MenuButton />
    <a href="/a">A</a>
    <LoginButton />
  </Header.Content>
  {status}
</Header>
```

| SDS                               | SD3                                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `skipLinkId`, `skipLinkText`      | `<Header.SkipLink href="#…">…</Header.SkipLink>`, with the SDS defaults `#main` and "Gå til innhold"                |
| `logoText`                        | `<Header.Logo productName="…" />`. Without it, `<Header.Logo />`                                                    |
| `logoLink={<X … />}`              | `<Header.LogoLink asChild><X …><Header.Logo /></X></Header.LogoLink>`. Without it, the logo isn't a link, as in SDS |
| `leftSlot`, children, `rightSlot` | In that order in `<Header.Content>`                                                                                 |
| `applicationStatus`               | After `<Header.Content>`, inside `<Header>`                                                                         |
| `topSlot`                         | Before `<Header>`, in a fragment, with a warning                                                                    |
| `HeaderProps`                     | `HeaderProps`, with a warning                                                                                       |

A `logoLink` that isn't a JSX element and `{...spread}` props are flagged. The `@sikt/sds-header` stylesheet import is removed.

#### Input and TextArea (`@sikt/sds-input`)

`TextInput`, `EmailInput`, `NumberInput`, `PasswordInput` and `TelInput` become a native SD3 `Input` with that `type`, and `TextArea` a native SD3 `Textarea`, each in a `Field`, as for [Select](#select-siktsds-select):

```tsx
<TextInput label="Name" helpText="As in your passport" errorText={error} className="x"
  onChange={(event, value) => set(value)} />
// →
<Field className="x">
  <Field.Label>Name</Field.Label>
  <Field.Description>As in your passport</Field.Description>
  {error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}
  <Input type="text" onChange={(event) => { const value = event.target.value; return set(value); }} />
</Field>
```

| SDS             | SD3                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TextInput`     | `<Input type="text" />`                                                                                                                          |
| `EmailInput`    | `<Input type="email" />`                                                                                                                         |
| `NumberInput`   | `<Input type="number" />`                                                                                                                        |
| `PasswordInput` | `<Input type="password" />`                                                                                                                      |
| `TelInput`      | `<Input type="tel" />`                                                                                                                           |
| `Input`         | `<Input type="…" />` with its own `type`, or a `SearchField` as for `SearchInput` with `type="search"`. A dynamic `type` is kept, with a warning |
| `TextArea`      | `<Textarea />`                                                                                                                                   |
| `TextAreaProps` | `TextareaProps`, under the SDS name, with a warning                                                                                              |

- `className` and `id` go on the `Field`, the other props on the `Input` or `Textarea`. Without `label`, `helpText`, `errorText`, `className` and `id` there is no `Field`.
- A `type` prop wins over the component's, as in SDS.
- A dynamic `helpText` or `errorText` renders only when it's set, as in SDS.
- `onChange(event, value)` becomes the native `onChange(event)`, as for Select.
- SD3 inputs have no icons: `EmailInput`, `PasswordInput` and `TelInput` lose theirs, and an `icon` prop is dropped with a warning.
- SDS `NumberInput` lost focus on mouse wheel, so scrolling didn't change the value. SD3 `Input` doesn't, so check number inputs in scrollable pages.

`SearchInput` becomes a native `<input type="search">` in an SD3 `SearchField`, with its clear and search buttons:

```tsx
<SearchInput label="Search" value={q} onChange={(event, value) => setQ(value)}
  clearActionProps={{ onClick: clear, "aria-label": "Clear" }} actionProps={{ onClick: search, "aria-label": "Search" }} />
// →
<Field id="search-6">
  <Field.Label>Search</Field.Label>
  <SearchField>
    <input type="search" id="search-6" value={q} onChange={(event) => { const value = event.target.value; return setQ(value); }} />
    {q && <Button type="button" size="small" variant="tertiary" theme="neutral" aria-label="Clear" onClick={clear}><Button.Icon><CloseIcon /></Button.Icon></Button>}
    <SearchField.Divider />
    <Button type="button" size="small" variant="tertiary" aria-label="Search" onClick={search}><Button.Icon><SearchIcon /></Button.Icon></Button>
  </SearchField>
</Field>
```

- `SearchField` styles a native `<input>`, not SD3 `Input`, so the codemod links it to the `Field` itself: the same `id` on both, and `aria-describedby`, `aria-errormessage` and `aria-invalid` for the help and error text. Without an `id`, it adds `id="search-<line>"` and warns: use `useId()` if the component can render more than once.
- The clear button is only there when the input has a `value`, as in SDS. `type`, `aria-label` and `onClick` come from `clearActionProps` and `actionProps`, with the SDS defaults `type="button"`, "Tøm søketekst" and "Søk". `CloseIcon` and `SearchIcon` are imported from `@sikt/sds-icons`.
- SD3 `SearchField` renders a `<form>`. A `SearchInput` inside a `<form>` is flagged, since forms can't be nested.

`InputProps` becomes SD3 `InputProps` under the same name, with a warning: the SD3 props are the native `<input>` props. The `@sikt/sds-input` stylesheet import is removed once no file in the project imports a component from `@sikt/sds-input`, and the package stays in `package.json` while it's used. `{...spread}` props are flagged.

#### List (`@sikt/sds-list`)

The SDS list components become subcomponents of SD3 `List`, with the same props. References outside JSX, such as `ordered ? OrderedList : UnorderedList`, are rewritten too. If the file already has a `List`, it's imported as `Sd3List`.

| SDS                                               | SD3                                             |
| ------------------------------------------------- | ----------------------------------------------- |
| `UnorderedList`                                   | `List.Unordered`                                |
| `OrderedList`                                     | `List.Ordered`                                  |
| `DescriptionList`                                 | `List.Description`                              |
| `ListItem`                                        | `List.Item`                                     |
| `DescriptionTerm`                                 | `List.Term`                                     |
| `DescriptionDetails`                              | `List.Details`                                  |
| `ListItemProps`                                   | `ListItemProps`                                 |
| `DescriptionTermProps`, `DescriptionDetailsProps` | `DescriptionProps`, imported under the SDS name |

`ListProps` stays on `@sikt/sds-list` and is flagged: use `UnorderedListProps`, `OrderedListProps` or `DescriptionProps`. The `@sikt/sds-list` stylesheet import is removed.

#### Message (`@sikt/sds-message`)

| SDS                                                  | SD3                                                                                                                |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `<ApplicationStatus variant callToAction>…</…>`      | `<ApplicationStatus variant><ApplicationStatus.Message>…</…><ApplicationStatus.Description>{callToAction}</…></…>` |
| `<Alert variant callToAction>…</…>`                  | `<StatusMessage role="alert" variant>…</StatusMessage>`                                                            |
| `<ErrorSummary>…</…>`                                | `<StatusMessage aria-live="polite" tabIndex={-1} variant="critical">…</StatusMessage>`                             |
| `<GuidePanel variant callToAction>…</…>`             | `<StatusMessage variant>…</StatusMessage>`                                                                         |
| `ApplicationStatusProps`                             | `ApplicationStatusProps`                                                                                           |
| `AlertProps`, `ErrorSummaryProps`, `GuidePanelProps` | `StatusMessageProps`, imported under the SDS name                                                                  |

- The children of a `StatusMessage` go in `StatusMessage.Description` (a `<p>`) when they're text, `{expressions}` or inline elements such as `<a>`, `<strong>` and `<Link>`, and in `StatusMessage.Body` (a `<div>`) otherwise. `callToAction` goes in `StatusMessage.Body` after them.
- The attributes SDS set by default (`role="alert"` on Alert, `aria-live` and `tabIndex` on ErrorSummary) are added unless the element sets them itself. SD3 `StatusMessage` sets no `role`.

Flagged for manual migration:

- `MessageButton` and `MessageButtonLink`, which stay on `@sikt/sds-message`: use SD3 `Button`.
- Elements whose only child is an `{expression}`, such as `<Alert>{error}</Alert>`. SDS rendered nothing when it was empty, SD3 always renders, so render it conditionally.
- `{...spread}` props, which may set `callToAction`.

The `@sikt/sds-message` stylesheet import is removed.

#### Notification (`@sikt/sds-notification`)

| SDS                       | SD3                                                                       |
| ------------------------- | ------------------------------------------------------------------------- |
| `import { Notification }` | `import { Badge } from "@sikt/sd3-design-system"`. Aliases are kept       |
| no `variant`              | `variant="info"` (SD3 default is `brand`). Other variants keep their name |
| `count={n}`               | children: `<Badge …>{n}</Badge>`                                          |
| `maxCount={n}`            | `maxNumber={n}`                                                           |

You get a warning for `{...spread}` props that may set `count` or `maxCount`, `NotificationProps`, and `Notification` used outside JSX.

#### Pagination (`@sikt/sds-pagination`)

| SDS                                                   | SD3                                                                                      |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `onClick={(event, index) => …}`                       | `onPageChange={(index) => …}`, when the function doesn't use `event`                     |
| `ariaLabelPrevious`, `ariaLabelNext`, `ariaLabelItem` | Dropped with a warning. SD3 shows visible "Forrige"/"Neste" labels, set them with `i18n` |
| `PaginationProps`                                     | `PaginationProps`, with a warning                                                        |

`aria-label`, `count`, `currentIndex`, `limit` and `className` are kept. An `onClick` that uses `event` or isn't an inline function, such as `onClick={handlePage}`, is left as it is and flagged, and so are `{...spread}` props. The `@sikt/sds-pagination` stylesheet import is removed.

#### Radio (`@sikt/sds-radio`)

SDS `RadioFieldset` passed `name`, `value` and `onChange` to its `RadioInput`s through context. SD3 `Fieldset` and `Radio` are native, so each `Radio` gets them itself:

```tsx
<RadioFieldset legend="City" helpText="Where you live" errorText={error} name="city" value={city}
  onChange={(event) => setCity(event.target.value)}>
  <RadioInput label="Oslo" value="oslo" />
</RadioFieldset>
// →
<Fieldset>
  <Fieldset.Legend>City</Fieldset.Legend>
  <Fieldset.Description>Where you live</Fieldset.Description>
  {error && <Fieldset.ValidationMessage>{error}</Fieldset.ValidationMessage>}
  <Fieldset.Content>
    <Radio name="city" checked={city === "oslo"} onChange={(event) => setCity(event.target.value)}
      aria-invalid={Boolean(error)} value="oslo">Oslo</Radio>
  </Fieldset.Content>
</Fieldset>
```

- This works for radios written out and radios rendered in a `.map()` inside the fieldset. A radio's own props win over the fieldset's, as in SDS.
- SDS generated a `name` when the fieldset had none. The codemod adds `name="radio-<line>"` and warns: use `useId()` if the component can render more than once.
- `errorText` on the fieldset makes each radio `aria-invalid`, as SDS did.
- On a `RadioInput`, `label` becomes the children, `error` becomes `aria-invalid`, and its own `onChange(event, value)` becomes the native `onChange(event)`, as for Select.
- `RadioInputProps` and `RadioFieldsetProps` become `RadioProps` and `FieldsetProps` under their SDS names, with a warning.

A `RadioInput` without `label` and `{...spread}` props are flagged. The `@sikt/sds-radio` stylesheet import is removed.

#### Select (`@sikt/sds-select`)

SD3 `Select` is a styled native `<select>`. The label, help text and error text move to a `Field` around it, and the options become `<option>` children:

```tsx
<Select label="Country" helpText="Where you live" errorText={error} className="x" name="country"
  onChange={(event, value) => save(value)} options={[{ label: "Norway", value: "no" }]} />
// →
<Field className="x">
  <Field.Label>Country</Field.Label>
  <Field.Description>Where you live</Field.Description>
  {error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}
  <Select name="country" onChange={(event) => { const value = event.target.value; return save(value); }}>
    <option value="no">Norway</option>
  </Select>
</Field>
```

- `className` and `id` go on the `Field`, the other props on the `Select`. Without `label`, `helpText`, `errorText`, `className` and `id` there is no `Field`, for example with `aria-labelledby`.
- A dynamic `helpText` or `errorText` renders only when it's set, as in SDS.
- `options` written as an array of object literals become `<option>`s and `<optgroup>`s. Any other `options` become `{options.map(…)}` of `<option>`s, with a warning to render option groups yourself.
- SDS called `onChange(event, value)`, SD3 calls the native `onChange(event)`. A handler with two parameters gets `const value = event.target.value`, other handlers are called with `event.target.value` as the second argument.
- `SelectProps` moves to SD3 with a warning, because SD3 `SelectProps` are the native `<select>` props.

Flagged for manual migration: `size`, which in SD3 is `large`, `medium` or `small`, and `{...spread}` props. The `@sikt/sds-select` stylesheet import is removed.

#### Table (`@sikt/sds-table`)

SDS table parts become SD3 `Table` subcomponents or native elements. If the file already has a `Table` that isn't an SDS one, SD3 `Table` is imported as `Sd3Table`.

```tsx
<Table caption="People" showCaption>
  <TableBody>
    <TableRow>
      <TableHeader>Bill</TableHeader>
      <TableCell data-th="Age">37</TableCell>
    </TableRow>
  </TableBody>
</Table>
// →
<Table><Table.Caption variant="under-table">People</Table.Caption>
  <tbody>
    <tr>
      <Table.Header scope="row">Bill</Table.Header>
      <Table.Cell>37</Table.Cell>
    </tr>
  </tbody>
</Table>
```

| SDS                                                | SD3                                                                       |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| `<Table caption>`                                  | `<Table>` with `<Table.Caption variant="hidden">` as its first child      |
| `<Table caption showCaption>`                      | `<Table>` with `<Table.Caption variant="under-table">` as its first child |
| `TableHead`, `TableBody`, `TableFoot`, `TableRow`  | `<thead>`, `<tbody>`, `<tfoot>`, `<tr>`                                   |
| `TableHeader`                                      | `Table.Header`, with `scope="row"` in a body or footer row without one    |
| `TableCell data-th`                                | `Table.Cell`, `data-th` is removed                                        |
| `TableProps`, `TableHeaderProps`, `TableCellProps` | `TableProps`, `TableHeaderProps`, `TableCellProps`                        |

- SD3 `Table.Header` defaults to `scope="col"`, SDS set no `scope`.
- SDS wrapped the table in a `<div>` that scrolled horizontally, and showed the rows as cards below 720px. SD3 does neither, so check narrow screens. `className` was on that `<div>`, it's now on the `<table>`, with a warning.
- A `<Table>` with `{...spread}`, `wrapperProps` or a dynamic `showCaption` is left as it is and flagged.
- `TableHeadProps`, `TableBodyProps`, `TableFootProps` and `TableRowProps` stay on `@sikt/sds-table` and are flagged: use the native element's props.

The `@sikt/sds-table` stylesheet import is removed.

#### Tabs (`@sikt/sds-tabs`)

SDS `Tabs` pairs tabs and panels by position, SD3 `Tabs` by a string `value`. The codemod gives them `value="0"`, `value="1"` and so on, and converts the index props:

```tsx
<Tabs controlledIndex={index} onValueChange={(i) => setIndex(i)} isSelectOnFocus>
  <TabList aria-label="Sections">
    <Tab icon={<StarIcon />}>One</Tab>
  </TabList>
  <TabPanel>First</TabPanel>
</Tabs>
// →
<Tabs value={String(index)} onValueChange={(value) => { const i = Number(value); return setIndex(i); }} activationMode="automatic">
  <Tabs.List aria-label="Sections">
    <Tabs.Tab value="0"><Tabs.Tab.Icon><StarIcon /></Tabs.Tab.Icon>One</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="0">First</Tabs.Panel>
</Tabs>
```

| SDS                                                      | SD3                                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `defaultIndex={1}`                                       | `defaultValue="1"`                                                                                              |
| `controlledIndex={index}`                                | `value={String(index)}`                                                                                         |
| `onValueChange={(index) => …}`                           | `onValueChange={(value) => { const index = Number(value); … }}`, other handlers are called with `Number(value)` |
| `isSelectOnFocus`                                        | `activationMode="automatic"`                                                                                    |
| `<TabList>`, `<Tab icon>`, `<TabPanel>`                  | `<Tabs.List>`, `<Tabs.Tab value>` with `<Tabs.Tab.Icon>`, `<Tabs.Panel value>`                                  |
| `TabsProps`, `TabListProps`, `TabProps`, `TabPanelProps` | `TabsProps`, `TabsListProps`, `TabsTabProps`, `TabsPanelProps`, under the SDS names, with a warning             |

- Tabs and panels written out one by one are numbered in order. Tabs or panels rendered with one `.map()` get `value={String(index)}`, and the map callback gets an `index` parameter if it has none.
- A `<Tabs>` whose first child isn't a `<TabList>`, whose tabs or panels are conditional or mixed with other content, or that has `{...spread}` props, is left as it is and flagged.
- SDS moved tabs that didn't fit into an overflow menu. SD3 `Tabs` doesn't, so check narrow screens.
- `TabLink` stays on `@sikt/sds-tabs` and is flagged: SD3 `Tabs` has no link tabs.

The `@sikt/sds-tabs` stylesheet import is removed.

#### Tag (`@sikt/sds-tag`)

| SDS                                                         | SD3                                                                  |
| ----------------------------------------------------------- | -------------------------------------------------------------------- |
| `<TagCategory category="N">` (1–7)                          | `<Tag color="category-N">`                                           |
| `<TagCategory>` without `category`                          | `<Tag color="brand">`, the SDS default                               |
| `<TagStatus variant="success\|info\|warning\|critical">`    | `<TagStatus variant="…">`                                            |
| `<TagStatus variant="brand\|neutral">` or without `variant` | `<Tag color="brand\|neutral">`, SD3 `TagStatus` has no such variants |
| `icon={<X />}` on a `Tag`                                   | `<Tag.Icon><X /></Tag.Icon>` before the label                        |
| `TagStatusProps`                                            | `TagStatusProps`                                                     |
| `TagCategoryProps`                                          | `TagProps`, imported under the SDS name                              |

`visibility` and the other props are kept. `icon` on a `TagStatus` that stays a `TagStatus` is flagged: SD3 `TagStatus` shows a fixed icon per variant. It is dropped when the element is migrated, and left as it is when the `variant` is dynamic.

Flagged for manual migration, and left on `@sikt/sds-tag`:

- `category="8"`, which has no SD3 color.
- A dynamic `category` or `variant`.
- `{...spread}` props, which may set SDS props.

The `@sikt/sds-tag` stylesheet import is removed.

#### Toggle (`@sikt/sds-toggle`)

`ToggleSwitch` → `Toggle`:

| SDS                          | SD3                                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `<ToggleSwitch label="…" />` | `<Toggle labelPosition="right">…</Toggle>`: SDS put the label after the switch, SD3 defaults to before      |
| `labelFirst`                 | No `labelPosition`, `left` is the SD3 default. A dynamic one becomes `labelPosition={x ? "left" : "right"}` |
| `showIcons`                  | Dropped, SD3 `Toggle` has no icons                                                                          |
| `checked` without `onChange` | `checked readOnly`, as SDS did                                                                              |
| `ToggleSwitchProps`          | `ToggleProps`, imported under the SDS name                                                                  |

`ToggleSegment` → `ToggleGroup`. SDS options each had `checked` and `onChange(event, value)`, an SD3 group has one `value` and `onChange(value)`, so the codemod derives them from the options:

```tsx
<ToggleSegment legend="View">
  <ToggleSegmentOption value="list" label="List" checked={view === "list"} onChange={(_e, v) => setView(v)} />
</ToggleSegment>
// →
<ToggleGroup aria-label="View" value={view} onChange={(v) => setView(v)}>
  <ToggleGroup.Item value="list">List</ToggleGroup.Item>
</ToggleGroup>
```

- It works for options written out and options rendered in a `.map()`, as long as every option has `checked={state === value}` (either way round) against the same `state`, and the same inline `onChange={(event, value) => …}` that doesn't use `event`. Otherwise the segment is left as it is and flagged.
- A string `legend` becomes `aria-label`, with a warning: SD3 `ToggleGroup` has no visible legend. Any other `legend` is flagged.
- `variant`, `orientation`, `name`, `helpText` and `errorText` have no SD3 equivalent, and are dropped with a warning.
- Option values become strings: `value={String(…)}`.
- `ref` is kept, with a warning: on `ToggleGroup` it's a `<div>` (was the `<fieldset>`) and replaces the group's own ref, which breaks arrow-key navigation. On `ToggleGroup.Item` it's a `<button>` (was the `<input>`).
- `ToggleSegmentProps` and `ToggleSegmentOptionProps` move to `ToggleGroupProps` and `ToggleGroupItemProps` under their SDS names, with a warning.

`{...spread}` props are flagged. The `@sikt/sds-toggle` stylesheet import is removed.

#### Typography (`@sikt/sds-core`)

| SDS                                               | SD3                                                                                                            |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `Heading1`…`Heading6`                             | the same names                                                                                                 |
| `<Heading level="2">`                             | `<Heading2>`                                                                                                   |
| `<Heading level={x}>`                             | ``<Heading1 asChild>{createElement(`h${x}`, null, <>…</>)}</Heading1>``, `createElement` imported from `react` |
| Heading without `variant`                         | `variant="editorial"` (SD3 default is `application`)                                                           |
| Heading `size="s"`, `"m"`, `"l"`                  | `size="sm"`, `"md"`, `"lg"`. `xxs`, `xs`, `xl` and `xxl` stay                                                  |
| `Link` `isExternal`, `asChild`                    | the same                                                                                                       |
| Link `noIcon`                                     | `hideIcon`                                                                                                     |
| Link `icon={X}`, `iconVariant="left"`             | `<Link.Icon>X</Link.Icon>` after, or before, the children                                                      |
| `Paragraph`, `size="s"`, `"l"`, `"default"`       | `Paragraph`, `size="sm"`, `"lg"`, removed                                                                      |
| `<Paragraph variant="label">`, `size="l"`         | `<Label asChild><p>…</p></Label>`, `size="lg"`                                                                 |
| `<Paragraph variant="overline">`                  | `<Span asChild variant="overline"><p>…</p></Span>`                                                             |
| Paragraph `as="span"`                             | `asChild` with that element as the child: `<Paragraph asChild><span>…</span></Paragraph>`                      |
| Paragraph `color="primary"`                       | removed                                                                                                        |
| `<ScreenReaderOnly>`                              | `<span className="sd3-visually-hidden">`, other props kept                                                     |
| ScreenReaderOnly `isFocusable`, `isFocusable={x}` | `data-focusable`, `data-focusable={x ? "" : undefined}`                                                        |
| ScreenReaderOnly `className="x"`, `className={x}` | `className="sd3-visually-hidden x"`, ``className={`sd3-visually-hidden ${x ?? ""}`}``                          |

Label and overline paragraphs keep SDS' element (`<p>` or `as`) with `asChild`, because SD3's `Label` renders a `<label>` and `Span` a `<span>`. When the file already imports a `Label` or `Span` from elsewhere, SD3's is imported as `Sd3Label` or `Sd3Span`.

You get a warning, and the element is left as is, for:

- `isNavigation` on Link, and `icon` together with `asChild`.
- `modifier` and a `color` other than `primary` on Paragraph.
- A dynamic `variant`, `size`, `iconVariant` or `color`, and `{...spread}` props.
- `ParagraphProps`, `LabelProps`, `BodyProps` and `OverlineProps`, whose SD3 namesakes have a different API.
- `ScreenReaderOnlyProps`, which has no SD3 equivalent: use `HTMLAttributes<HTMLSpanElement>`.
- `Figure` and `FigureProps`, which have no SD3 migration yet. They stay on `@sikt/sds-core`, and every `<Figure>` is flagged.

`@sikt/sds-core`'s stylesheet import is removed once no file in the project imports a component from `@sikt/sds-core`, such as `Figure`.

## Contribute

See [CONTRIBUTING.md](./CONTRIBUTING.md) for how the codemod is built and tested, how to add a job, and how to add a component codemod.
