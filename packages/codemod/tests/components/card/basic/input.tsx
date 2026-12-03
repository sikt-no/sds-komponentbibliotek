import { Card, type CardProps } from "@sikt/sds-card";
import "@sikt/sds-card/dist/index.css";

export const A = ({ lead }: { lead?: string }) => (
  <>
    <Card
      image={<img src="/a.jpg" alt="" />}
      overlineText="News"
      headingLevel="h2"
      headingText="Title"
      leadText={lead}
      callToAction={<a href="/more">Read more</a>}
      className="x"
    >
      <p>Body</p>
    </Card>
    <Card headingText="Plain" />
  </>
);
export type P = CardProps;
