import { Breadcrumbs as Crumbs, type BreadcrumbsItemProps as BreadcrumbItemProps } from "@sikt/sd3-design-system";

export const A = ({ items }: { items: BreadcrumbItemProps[] }) => (
  <Crumbs aria-label="Sti">
    {items.map((i, n) => (
      <Crumbs.Item key={n} className="c" href={`/${n}`} {...i} />
    ))}
  </Crumbs>
);
