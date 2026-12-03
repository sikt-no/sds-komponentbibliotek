import { Details, type DetailsProps } from "@sikt/sds-details";
import "@sikt/sds-details/dist/index.css";

export const A = (props: DetailsProps) => (
  <>
    <Details summary="Read more" name="faq" open>
      <p>Hidden text</p>
    </Details>
    <Details summary={<strong>Small</strong>} size="small" className="x">
      Text
    </Details>
    <Details summary="Large" size="large">
      Text
    </Details>
  </>
);
