import { Paragraph, Figure } from "@sikt/sds-core";
import { Label } from "some-form-library";

export const Paragraphs = () => (
  <>
    <Paragraph>Body</Paragraph>
    <Paragraph size="s" className="intro">Small</Paragraph>
    <Paragraph size="l" color="primary">Large</Paragraph>
    <Paragraph size="default">Default size</Paragraph>
    <Paragraph as="span">Span body</Paragraph>
    <Paragraph variant="label" size="l">Label</Paragraph>
    <Paragraph variant="overline" as="div">Overline</Paragraph>
    <Figure />
  </>
);
