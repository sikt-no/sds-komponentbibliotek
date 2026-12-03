import type { DescriptionTermProps, ListItemProps, ListProps } from "@sikt/sds-list";
import { type ListItemProps as ItemProps, ListItem } from "@sikt/sds-list";

export const A = (props: ListItemProps & ItemProps) => <ListItem {...props} />;
export type B = DescriptionTermProps | ListProps;
