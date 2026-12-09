import { HomeLandingIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { Link } from "../../core/index";
import type { BreadcrumbsProps } from "../index";
import { Breadcrumbs, BreadcrumbItem } from "../index";

const meta = preview.type<{ args: BreadcrumbsProps }>().meta({
  title: "SDS/Components/Breadcrumbs",
  component: Breadcrumbs,
});

const Template = {
  args: {
    "aria-label": "Navigation path",
  },
  render: (args: BreadcrumbsProps) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem>
        <Link href="/">Level 1</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <Link href="/">Level 2</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>Current page</BreadcrumbItem>
    </Breadcrumbs>
  ),
};

export const WithIcon = meta.story({
  args: {
    ...Template.args,
  },
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbItem>
        <Link icon={<HomeLandingIcon />} iconVariant="left" href="/">
          Home
        </Link>
      </BreadcrumbItem>
      <BreadcrumbItem>
        <Link href="/">Level 2</Link>
      </BreadcrumbItem>
      <BreadcrumbItem>Current page</BreadcrumbItem>
    </Breadcrumbs>
  ),
});

export const Default = meta.story({ ...Template });
