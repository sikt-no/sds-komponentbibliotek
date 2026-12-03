import type { DescriptionProps as DescriptionTermProps, ListItemProps } from "@sikt/sd3-design-system";
import type { ListProps } from "@sikt/sds-list";
import { type ListItemProps as ItemProps, List } from "@sikt/sd3-design-system";

export const A = (props: ListItemProps & ItemProps) => <List.Item {...props} />;
export type B = DescriptionTermProps | ListProps;
