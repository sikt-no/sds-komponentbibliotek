import { Link, Paragraph } from "@sikt/sd3-design-system";
import { Heading } from "@sikt/sds-core";

export const Untouched = ({ level, props }) => (
  <>
    <Heading level={level}>Dynamic level</Heading>
    <Link href="/" isNavigation>Navigation</Link>
    <Paragraph modifier="strong">Strong</Paragraph>
    <Paragraph color="secondary">Secondary</Paragraph>
    <Paragraph {...props}>Spread</Paragraph>
  </>
);
