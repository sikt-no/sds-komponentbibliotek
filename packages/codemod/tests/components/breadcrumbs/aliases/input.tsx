import { Breadcrumbs as Crumbs, BreadcrumbItem as Crumb, type BreadcrumbItemProps } from "@sikt/sds-breadcrumbs";

export const A = ({ items }: { items: BreadcrumbItemProps[] }) => (
  <Crumbs aria-label="Sti">
    {items.map((i, n) => (
      <Crumb key={n} className="c">
        <a href={`/${n}`} {...i} />
      </Crumb>
    ))}
  </Crumbs>
);
