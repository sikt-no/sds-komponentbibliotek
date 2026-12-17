import { Breadcrumbs, BreadcrumbItem } from "@sikt/sds-breadcrumbs";
import type { BreadcrumbsProps } from "@sikt/sds-breadcrumbs";
import "@sikt/sds-breadcrumbs/dist/index.css";
import NextLink from "next/link";

export const A = (props: BreadcrumbsProps) => (
  <Breadcrumbs aria-label="Navigasjonssti" className="crumbs">
    <BreadcrumbItem>
      <a href="/1">Level 1</a>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <NextLink href="/2" aria-current="page">Level 2</NextLink>
    </BreadcrumbItem>
    <BreadcrumbItem>
      <a href="/3" aria-current="page">
        Level 3
      </a>
    </BreadcrumbItem>
    <BreadcrumbItem>Current page</BreadcrumbItem>
  </Breadcrumbs>
);
