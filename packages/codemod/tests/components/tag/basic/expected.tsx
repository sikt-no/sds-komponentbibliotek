import { Tag, TagStatus, type TagProps as TagCategoryProps } from "@sikt/sd3-design-system";
import { StarIcon } from "@sikt/sds-icons";

export const A = (props: TagCategoryProps) => (
  <>
    <Tag color="category-3">Math</Tag>
    <Tag color="brand"><Tag.Icon><StarIcon /></Tag.Icon>Default</Tag>
    <TagStatus variant="success" visibility="strong">Done</TagStatus>
    <TagStatus variant="warning">Late</TagStatus>
    <Tag color="brand">Brand</Tag>
    <Tag color="neutral" className="x"><Tag.Icon><StarIcon /></Tag.Icon></Tag>
  </>
);
