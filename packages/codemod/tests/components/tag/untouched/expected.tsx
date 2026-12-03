import { TagStatus as Sd3TagStatus } from "@sikt/sd3-design-system";
import { TagCategory, TagStatus } from "@sikt/sds-tag";

export const A = ({ v }: { v: "info" | "brand" }) => (
  <>
    <TagCategory category="8">Eight</TagCategory>
    <TagStatus variant={v} icon={<b />}>Dynamic</TagStatus>
    <Sd3TagStatus variant="info">Info</Sd3TagStatus>
  </>
);
