# `@sikt/sd3-design-system`

<details>
  <summary>Table of Contents</summary>

- [Consume](#consume)
  - [Stylesheet](#stylesheet)
  - [React](#react)
- [Link](#link)
- [Design Tokens](#design-tokens)
- [Respomsive design](#responsive-design)
- [Font](#font)
  - [Content Security Policy (CSP)](#content-security-policy-csp)
- [Migration from SDS](#migration-from-sds)
- [License](#space-theme)

</details>

## Consume

```sh
npm i @sikt/sd3-design-system
```

### Stylesheet

```css
@layer sd3;
@import url("@sikt/sd3-design-system") layer(sd3);
```

### React

```js
import { Button } from "@sikt/sd3-design-system";
/**
 * NOTE: Importing CSS in JS is usually not a good idea,
 * see example for Stylesheets for how to import it into CSS
 */
import "@sikt/sd3-design-system/dist/index.css";

<Button>Hello, World!</Button>;
```

See [documentation in Storybook](https://designsystem.sikt.no/storybook/) for each component.

## Link

Different routing systems may affect the usage of the `<Link />` component. Make sure to read your frameworks documentation 🤓 Or use the `asChild` prop that uses [Radix UI Slot](https://www.radix-ui.com/primitives/docs/utilities/slot).

### Next.js

[Next.js Docs](https://nextjs.org/docs/pages/api-reference/components/link#if-the-child-is-a-custom-component-that-wraps-an-a-tag)

```js
import { Link as Sd3Link } from "@sikt/sd3-design-system";
import { default as NextLink, LinkProps as NextLinkProps } from "next/link";

export const Link = ({
                       href,
                       children,
                       ...rest
                     }: NextLinkProps & { children: ReactNode }) => {
  return (
    <Sd3Link asChild>
      <NextLink href={href} {...rest}>{children}</NextLink>
    </Sd3Link>
  );
};
```

### React Router

[React Router Docs](https://reactrouter.com/en/main/hooks/use-link-click-handler#uselinkclickhandler)

```js
import { Link as Sd3Link } from "@sikt/sd3-design-system";
import { Link as RouterLink, LinkProps as RouterLinkProps } from "react-router";

export const Link = ({
                       to,
                       children,
                       ...rest
                     }: RouterLinkProps) => {
  return (
    <Sd3Link asChild>
      <RouterLink to={to} {...rest}>{children}</RouterLink>
    </Sd3Link>
  );
};
```

## Design Tokens

[@sikt/sd3-design-tokens/README.md](../design-tokens/README.md)

## Responsive design

Components lacks built in responsivity, as specified. Responsive design is left for the consumer to handle. This can be done with the different component sizes and [multiple rendered markup and CSS](./src/Header/stories/Header.stories.tsx) or viewport detection on the client side with JavaScript. Please remember to use [relative sizes](../../docs/A11Y.md#relative-sizes) for breakpoints (which can be found in the Design Tokens).

## Font

Sikt uses Haffer as font-family. The license doesn't allow for distribution from other domians than our CDN (static.sikt.no) so do not copy or publish it.

### Content Security Policy (CSP)

To allow fetching of this resource you need to add it to your CSPs `font-src`:

```http
font-src 'self' https://static.sikt.no/;
```

## Migration from SDS

Sikt designsystem 2.0 (SDS) & Sikt designsystem 3.0 (SD3) does play nicely together. Meaning you can take the migration at your own pace, migrating one component at a time or one page at a time.

Base CSS on `:root` like `color` and `background-color` can be chosen by you which one has presidence by using CSS @layers.

```css
@layer reset, sds, my-own-more-specific-layer;

@import url("@sikt/sds-core") layer(sds);
@import url("@sikt/sds-button") layer(sds);
...
@import url("@sikt/sd3-design-system");
```

### Codemod

Automated migrations scripts can be found and used from the package [@sikt/sd3-codemod](../codemod/README.md).

## License

[License](LICENSE.md)
