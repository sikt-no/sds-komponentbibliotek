import { Heading, Heading2, Heading3 as H3, type HeadingProps } from "@sikt/sds-core";

export const Headings = () => (
  <>
    <Heading2>Default</Heading2>
    <Heading2 variant="application" size="s">Application small</Heading2>
    <H3 size="xl" id="x">Alias</H3>
    <Heading level="4" size="m">Generic</Heading>
  </>
);
