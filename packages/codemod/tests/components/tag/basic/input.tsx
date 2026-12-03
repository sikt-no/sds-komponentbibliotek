import { TagCategory, TagStatus, type TagCategoryProps } from "@sikt/sds-tag";
import "@sikt/sds-tag/dist/index.css";
import { StarIcon } from "@sikt/sds-icons";

export const A = (props: TagCategoryProps) => (
  <>
    <TagCategory category="3">Math</TagCategory>
    <TagCategory icon={<StarIcon />}>Default</TagCategory>
    <TagStatus variant="success" visibility="strong">Done</TagStatus>
    <TagStatus variant="warning" icon={<StarIcon />}>Late</TagStatus>
    <TagStatus>Brand</TagStatus>
    <TagStatus variant="neutral" className="x" icon={<StarIcon />} />
  </>
);
