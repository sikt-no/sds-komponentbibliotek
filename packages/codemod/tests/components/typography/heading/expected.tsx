import { Heading2, Heading3 as H3, type HeadingProps, Heading4 } from "@sikt/sd3-design-system";

export const Headings = () => (
  <>
    <Heading2 variant="editorial">Default</Heading2>
    <Heading2 variant="application" size="sm">Application small</Heading2>
    <H3 variant="editorial" size="xl" id="x">Alias</H3>
    <Heading4 variant="editorial" size="md">Generic</Heading4>
  </>
);
