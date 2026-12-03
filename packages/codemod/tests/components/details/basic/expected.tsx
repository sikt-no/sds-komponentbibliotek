import { Details, type DetailsProps } from "@sikt/sd3-design-system";

export const A = (props: DetailsProps) => (
  <>
    <Details name="faq" open><Details.Summary>Read more</Details.Summary><Details.Content><p>Hidden text</p></Details.Content></Details>
    <Details size="compact" className="x"><Details.Summary><strong>Small</strong></Details.Summary><Details.Content>Text</Details.Content></Details>
    <Details><Details.Summary>Large</Details.Summary><Details.Content>Text</Details.Content></Details>
  </>
);
