import { Heading, Link, Paragraph } from "@sikt/sds-core";

export const Untouched = ({ level, props }) => (
  <>
    <Heading level={level}>Dynamic level</Heading>
    <Link href="/" isNavigation>Navigation</Link>
    <Paragraph modifier="strong">Strong</Paragraph>
    <Paragraph color="secondary">Secondary</Paragraph>
    <Paragraph {...props}>Spread</Paragraph>
  </>
);
