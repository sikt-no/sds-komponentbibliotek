import { createElement } from "react";
import { Link, Paragraph, Heading1 } from "@sikt/sd3-design-system";

export const Untouched = ({ level, props }) => (
  <>
    <Heading1 asChild variant="editorial">{createElement(`h${level}`, null, <>Dynamic level</>)}</Heading1>
    <Link href="/" isNavigation>Navigation</Link>
    <Paragraph modifier="strong">Strong</Paragraph>
    <Paragraph color="secondary">Secondary</Paragraph>
    <Paragraph {...props}>Spread</Paragraph>
  </>
);
