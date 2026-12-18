# Changelog

All notable changes to this project will be documented in this file. See [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version) for commit guidelines.

## [1.0.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.7.0...@sikt/sd3-design-system@1.0.0) (2026-12-18)

First stable release of `@sikt/sd3-design-system`. SD3 is now the recommended design system for Sikt products.

### Dependencies

- **deps:** bump `@sikt/sd3-design-tokens` to `^2.0.0`
- **deps:** bump `@sikt/sd3-sikt-logo` to `^1.0.1` (via `^1.0.0` caret range)

## [0.7.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.6.0...@sikt/sd3-design-system@0.7.0) (2026-12-17)

### ⚠ BREAKING CHANGES

- **design-system:** rename IconPosition to HorizontalPosition

- **design-system:** rename IconPosition to HorizontalPosition ([9e964c8](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/9e964c878ef4aa4849cc0f85d6476c32eddeeee7))

### Features

- **design-system:** add Breadcrumb component ([9d27f1a](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/9d27f1ae84bd7d5fbc36e152b4764b7e09a1b4e1))
- **design-system:** add sd3 surface component ([d3e1966](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/d3e19668252066ee10632cb03d630f819a7b9f6e))
- **design-system:** form primitives accept and forward ref ([af592bd](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/af592bdc4d743f76ef5ecb7977562b4ed0e729b0))
- **design-system:** re-export all shared types from root ([163de29](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/163de2984aa5e697e3c2271f049fe6f62e87287e))
- **sd3:** status message dismissable ([4b85551](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/4b85551ff9eff6ff78845eb2382206d42a504144))

### Bug Fixes

- **deps:** update radix-ui ([1941804](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/1941804c7f01439186cc6d5f7ded332213b16cbc))
- **design-system:** make Table usable in server components ([6c8d82a](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/6c8d82abb83990299567e629013b473fca345362))
- **sd3:** status icons color in forced-colors mode ([4a6666a](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/4a6666a21a6fea7c78610304b33cf9aa84b5a0c6))
- **tag-status:** restore white text on warning strong variant ([2f36054](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2f360540ac463ebc54a9168907816c343d08563d))

## [0.6.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.5.0...@sikt/sd3-design-system@0.6.0) (2026-12-08)

### ⚠ BREAKING CHANGES

- **sd3:** change visually-hidden focusable to use data attribute

### Features

- **design-system:** add sd3 table component ([45b42a0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/45b42a04a2d3ae81966142e81cb6551f1c5df210))
- **sd3:** add sizes to textarea component ([c76e940](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/c76e940923eada5ec274803ccb7b75a34d6f3476))
- **sd3:** change visually-hidden focusable to use data attribute ([2274a31](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2274a3156a41b184467259dacec061b36a5eab59))

### Bug Fixes

- **deps:** update dependency invokers-polyfill to ^1.0.5 ([a86c132](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/a86c132be4e52d80cf536c7b53b1f3b215fc5054))
- **popover:** hide popover until floating-ui has positioned it ([2b4101b](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2b4101b59e9818d44ce90d4a57b85dc697a10863))
- **sd3:** button group split removed from vertical ([669cedd](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/669ceddef14b3b597c22fd8faa43ecfa36ecb928))

## [0.5.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.4.0...@sikt/sd3-design-system@0.5.0) (2026-11-30)

### Features

- **design-system:** add SD3 Popover component ([810313f](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/810313f877c4d377451d0db04a902e6906459c6c))
- **design-system:** add Spinner component ([b562871](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/b562871693e6b97f0fd75a7a525f424e3ce8eb66))
- **design-system:** update tabs to match new figma design ([fcc62bc](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/fcc62bc0b4c8c73612bd3a48b6560f33e8cd50e2))

### Bug Fixes

- **deps:** update @sikt/sds-icons@5.2.0 ([1b89931](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/1b8993183049a6959216c610a83fca6dc661151f))

## [0.4.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.3.1...@sikt/sd3-design-system@0.4.0) (2026-11-23)

### ⚠ BREAKING CHANGES

- **button.group:** change orientation prop to direction
- **card:** change orientation prop to direction
- **card:** change variant prop to orientation

### Features

- **button:** add button group component ([f5b3649](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/f5b36495c1bcda0fb264e32fc8a25ca92811ae32))
- **card:** change variant prop to orientation ([a2d4b2e](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/a2d4b2e2ef495b859d9cccdc67e24043a0f4deab))
- **design-system:** add sd3 search field component ([b9f54fa](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/b9f54fa8514277c636e3a8a347d044d7c8c55af2))
- **dialog:** add component ([ef805c8](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/ef805c8403d991f1e432cfba38089ff625ac19df))
- **tabs:** add SD3 Tabs ([bdb6afb](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/bdb6afbc96aa9d3a760238fa7cd6e819c633de8c))

### Bug Fixes

- **button.group:** change orientation prop to direction ([035c950](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/035c950094d20babb2b49284afbb6c56b1ad1a9e))
- **button:** add donut scope to styles ([3c985bb](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/3c985bb38381034afd6a1fa35497a09cbd7c63bf))
- **card:** change orientation prop to direction ([5b5f14d](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/5b5f14dffe00a547ed0b830e23fd1a74eca8b954))
- **input:** set height on input types with content that differs from font-size ([ff687d2](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/ff687d2b70aebf385164266249408fa5f05c779c))

## [0.3.1](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.3.0...@sikt/sd3-design-system@0.3.1) (2026-11-16)

### Bug Fixes

- **deps:** update @sikt/sd3-design-tokens@0.4.1 with button theme fix ([052eeb0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/052eeb09f1cdf1980fc3a8b5038b5d9820b5fe10))
- **design-tokens:** make button themes follow data-color-theme ([57a1f03](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/57a1f037fa80bf2c6da6439841a4ff0450ff0518))

## [0.3.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.2.2...@sikt/sd3-design-system@0.3.0) (2026-11-13)

### Features

- **badge:** add position component ([cf0b18b](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/cf0b18bb9573147f206ba6628dc7ab8304c9d0fd))
- **progress-indicator:** add sd3 progress indicator component ([8477a3a](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/8477a3a1ff1d15114af84d747be3062523d48856))
- **sd3-pagination:** bold font-weight on hover, pressed, and selected ([d724c54](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/d724c54b82dfdbcd56bb36f68a66d4388695f082))
- **sd3:** add SD3 Pagination component ([c79c6b2](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/c79c6b298f23f45339414b669e4364a6129730e8))

### Bug Fixes

- **deps:** update @sikt/sd3-design-tokens@0.4.0 ([9a08847](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/9a088478f23b3d0ca3b70c58232f408b11824f8a))
- **deps:** update react ([d07f210](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/d07f210f5d38322432776e90a3b0dbe18898ad8d))
- **design-system:** align StatusMessage with Figma spec ([bd4dba8](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/bd4dba8f3177734b9adb50600811085801dec362))
- **dialog:** css reset for modal dialog ([8c23b63](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/8c23b63574399d6c916e8aaba74838195c9d3f4c))

## [0.2.2](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.2.1...@sikt/sd3-design-system@0.2.2) (2026-11-04)

### Features

- **application-status:** add component ([974c8f4](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/974c8f402cc44b3095d662c5fb3cbc18966c9749))
- card ([5a651df](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/5a651df3f2a0defdedaa13e950b3862743587717))
- **checkbox:** add sd3 Checkbox and CheckboxCard components ([f498cd7](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/f498cd755254cb7bdee0d926a1c44779342e1121))
- **inline-message:** add InlineMessage component ([d0d9dc0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/d0d9dc0d7ace58843923a083f8d3c0209ec831f8))
- **list:** add prop for hiding list style ([3bafe26](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/3bafe260cb52a1ac969fd0cecebee95acf8fed77))
- **toggle-group:** add component ([551470a](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/551470a4e0953357a1d48320ed64efc24cd90d5e))
- **toggle:** add Toggle component ([fa04706](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/fa04706b502b6ca129471d5b0e160528e754f470))

### Bug Fixes

- **button:** show pressed background during :active+:hover ([feccd34](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/feccd34b028e228260ad424be1cd3158049c75e2))
- **deps:** update @sikt/sd3-design-tokens ([dc19d44](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/dc19d449f9fa3a43c02e00907c339599ae906ca0))

## [0.2.1](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.2.0...@sikt/sd3-design-system@0.2.1) (2026-10-27)

### Features

- **badge:** add component ([2a28695](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2a286952906134a31ce24b277940d33785f2d97e))

### Bug Fixes

- **deps:** update @sikt/sd3-design-tokens ([4fb7c54](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/4fb7c54112606f6d86e9390fa8acb29809f9dc1c))
- **deps:** update @sikt/sd3-design-tokens ([a0a15cb](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/a0a15cb68f09e1c176c7aa9c7b1ecdffcf0ae37e))
- **radio-card:** keep card background and help text color when disabled ([2d3c96f](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2d3c96ff59a95ad64393f36631bb9ba37f89f550))

## [0.2.0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/compare/@sikt/sd3-design-system@0.1.0...@sikt/sd3-design-system@0.2.0) (2026-10-23)

### ⚠ BREAKING CHANGES

- **button:** remove iconOnly prop and use css instead

### Features

- add footer component ([4a9f8dc](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/4a9f8dcd76291d8ae5799b151a7af0980ef34691))
- add header component ([381bfee](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/381bfee3e43824d5b9d2d11357a9b302c7f2389a))
- **astro:** add links to 3.0 from warning message ([e2b070c](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/e2b070c3baff9d653f9b76ebddb9a4def9a45510))
- **button:** add avatar button ([96d3c5d](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/96d3c5dc0a1fb4248a887078f23b04d59143d787))
- **button:** remove iconOnly prop and use css instead ([f21fe17](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/f21fe170c7473f6bc5c7aedcf871c249ca7b6caf))
- **list:** add sd3 list components ([52274e3](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/52274e375bbbee69b9ceb69bac20e875225b5570))
- **radio:** add sd3 Radio and RadioCard components ([773ae5f](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/773ae5f19c3a0e51aa30b1edad841b53ce20747c))
- **sd3:** add Chip component ([7dabe67](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/7dabe67585005863057a225f8f1ee5935dd5dd97))
- **sd3:** add Fieldset component ([ebe1e84](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/ebe1e844cd10aced2b30ea0ad81a2bf5587973fd))
- **sd3:** add sds-icons css ([85f3327](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/85f33273b648e87a7fd4f7d796cfe0f2fbc3b5d7))
- **select:** add sd3 Select component ([fd83ffa](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/fd83ffa3b63824a2c9cbf8bc39bfaf88bd8fa5ad))
- **sikt-logo:** size prop ([e49e088](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/e49e08838e419981b8460237061a68ee05d238d2))
- **textarea:** add SD3 Textarea component ([56e9f96](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/56e9f96097f4b965d0743364dac5c98dd8ca6f4a))

### Bug Fixes

- **button:** hover border + disabled background + height ([dcda981](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/dcda9815d79b2ea385e574d0504c45d9b7998197))
- **fieldset:** stabilize screenshot test and remove broken figma code ([0f4891d](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/0f4891df3b62e365617024ddca742e9233a10578))
- **sikt-logo:** size for variant product ([71c88a7](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/71c88a789d03ee5ad937a879fa0d502ecf4da528))

## 0.1.0 (2026-10-05)

### ⚠ BREAKING CHANGES

- **button:** rename theme danger to critical
- **status-message:** rename theme failure to critical

### Features

- **button:** rename theme danger to critical ([646c825](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/646c825dfcad0c8288d6ce44b4d3dccadebc80ae))
- **css:** move reset styles to own layer to support rearranging of order ([03512d4](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/03512d48e18d54ca954340291e241884c9255773))
- **design-tokens:** update color tokens from figma ([cab204e](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/cab204e484d2baf8a2c2a89362f72c4d45f61243))
- **field:** add Field compound component ([955de9b](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/955de9b820694f2299a95d7366a4af1da994be3a))
- **link:** rename prop noIcon to hideIcon ([1652337](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/16523377ec58327baec2b9bf63b363270f2d70d4))
- **sd3:** add design tokens to css ([229f734](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/229f734218529dc1edbda65a3d077a19f3a43c90))
- **sd3:** add packages ([40cb2d1](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/40cb2d173ef2fa34692313689c4779b2ff1505fb))
- **sd3:** add sd3-input component ([c67c847](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/c67c847d60dd0ebfde2d33bc5a89a37356b02744))
- **sd3:** add StatusMessage component ([4301717](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/43017171f3fb257c2ce529d892434235b206877b))
- **sd3:** add typography component ([5284fd1](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/5284fd1e307e11f041618d439dffade3e39ae5aa))
- **sd3:** add typography headline css classes ([4bacd27](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/4bacd272bd5dd40163c95aa44ce48e2dd6ae294c))
- **sd3:** setup component skeleton & standardized system types ([adeb396](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/adeb396877f407cc421f4b0bb7a9deb74faeb0a6))
- **status-message:** rename theme failure to critical ([3541219](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/3541219b06671409cf7170095079c72ce3eb35ec))

### Bug Fixes

- **deps:** update @sikt/sd3-design-tokens@0.2.0 ([3bc25f6](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/3bc25f6d01458ca382c252eccae2e49893b38948))
- **deps:** update dependency @radix-ui/react-slot to ^1.3.3 ([240ada5](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/240ada5739bff7bcf9b05ccfa4a219c1b31e8f1c))
- **field:** reference validation message from aria-describedby ([2d22220](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/2d2222031627c2392ba36fe4e7d7b4da716d665a))
- incorrect prefix on css variable focus-box-shadow ([7859c28](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/7859c286324f162fe9092404a426443328b26497))
- **sd3:** add focus visible box shadow css variable ([774a4a0](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/774a4a0b985b8b1dd5276894f188d84e8e4202ad))
- **sd3:** change types for size & variant ([992da51](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/992da514b9dece9f83a11e873e9df4e538df9862))
- **status-message:** point Code Connect url at component set node ([f02d3a7](https://gitlab.sikt.no/designsystem/sds-komponentbibliotek/commit/f02d3a740c5a1f90bb0e2c6a020d153e5ecc7896))
