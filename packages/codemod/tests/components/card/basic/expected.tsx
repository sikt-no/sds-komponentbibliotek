import { Card, Heading2, Heading3, Paragraph, Span, type CardProps } from "@sikt/sd3-design-system";

export const A = ({ lead }: { lead?: string }) => (
  <>
    <Card className="x"><Card.Image><img src="/a.jpg" alt="" /></Card.Image><Card.Content><Span variant="overline">News</Span><Heading2 variant="editorial" size="xs">Title</Heading2>{lead && <Paragraph size="xl">{lead}</Paragraph>}<p>Body</p><a href="/more">Read more</a></Card.Content></Card>
    <Card><Card.Content><Heading3 variant="editorial" size="xs">Plain</Heading3></Card.Content></Card>
  </>
);
export type P = CardProps;
