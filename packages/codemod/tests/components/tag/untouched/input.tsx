import { TagCategory, TagStatus } from "@sikt/sds-tag";

export const A = ({ v }: { v: "info" | "brand" }) => (
  <>
    <TagCategory category="8">Eight</TagCategory>
    <TagStatus variant={v} icon={<b />}>Dynamic</TagStatus>
    <TagStatus variant="info">Info</TagStatus>
  </>
);
