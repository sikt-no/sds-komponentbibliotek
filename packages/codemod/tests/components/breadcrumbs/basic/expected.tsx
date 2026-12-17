import { Breadcrumbs } from "@sikt/sd3-design-system";
import type { BreadcrumbsProps } from "@sikt/sd3-design-system";
import NextLink from "next/link";

export const A = (props: BreadcrumbsProps) => (
  <Breadcrumbs aria-label="Navigasjonssti" className="crumbs">
    <Breadcrumbs.Item href="/1">Level 1</Breadcrumbs.Item>
    <Breadcrumbs.Item asChild>
      <NextLink href="/2">Level 2</NextLink>
    </Breadcrumbs.Item>
    <Breadcrumbs.Item href="/3">
        Level 3
      </Breadcrumbs.Item>
    <Breadcrumbs.Item>Current page</Breadcrumbs.Item>
  </Breadcrumbs>
);
