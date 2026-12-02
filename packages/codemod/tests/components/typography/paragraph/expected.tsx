import { Paragraph, Label as Sd3Label, Span } from "@sikt/sd3-design-system";
import { Figure } from "@sikt/sds-core";
import { Label } from "some-form-library";

export const Paragraphs = () => (
  <>
    <Paragraph>Body</Paragraph>
    <Paragraph size="sm" className="intro">Small</Paragraph>
    <Paragraph size="lg">Large</Paragraph>
    <Paragraph>Default size</Paragraph>
    <Paragraph asChild><span>Span body</span></Paragraph>
    <Sd3Label asChild size="lg"><p>Label</p></Sd3Label>
    <Span asChild variant="overline"><div>Overline</div></Span>
    <Figure />
  </>
);
