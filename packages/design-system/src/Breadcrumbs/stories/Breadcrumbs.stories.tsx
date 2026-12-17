import { NavigateToPreviousIcon } from "@sikt/sds-icons";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Link } from "../../Typography/src/Link/Link";
import { Breadcrumbs, type BreadcrumbsProps } from "../index";

const meta = preview.type<{ args: BreadcrumbsProps }>().meta({
  title: "SD3/Breadcrumbs",
  component: Breadcrumbs,
  args: { children: null },
  subcomponents: {
    "Breadcrumbs.Item": Breadcrumbs.Item,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Shows the trail from the top of the site to the current page. The last item automatically receives `aria-current="page"`.',
      },
    },
  },
  argTypes: {
    size: {
      control: { type: "inline-radio" },
    },
    children: {
      control: false,
      table: { type: { summary: "ReactNode" } },
    },
  },
});

export const CurrentAsLink = meta.story({
  args: {
    "aria-label": "Breadcrumbs",
  },
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
      <Breadcrumbs.Item href="/studies">Studies</Breadcrumbs.Item>
      <Breadcrumbs.Item href="/studies/informatics">
        Informatics
      </Breadcrumbs.Item>
      <Breadcrumbs.Item href="/studies/informatics/admission">
        Admission
      </Breadcrumbs.Item>
    </Breadcrumbs>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Pass `href` on the last item to keep it interactive — useful when the current page is still navigable (e.g. anchors back to the top).",
      },
    },
  },
});

export const CurrentAsText = meta.story({
  args: {
    "aria-label": "Breadcrumbs",
  },
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
      <Breadcrumbs.Item href="/studies">Studies</Breadcrumbs.Item>
      <Breadcrumbs.Item href="/studies/informatics">
        Informatics
      </Breadcrumbs.Item>
      <Breadcrumbs.Item>Admission</Breadcrumbs.Item>
    </Breadcrumbs>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Omit `href` on the last item to render it as plain text instead of an inert link.",
      },
    },
  },
});

export const BackButtonAlternative = meta.story({
  render: () => (
    <Link href="/studies/informatics">
      <Link.Icon>
        <NavigateToPreviousIcon />
      </Link.Icon>
      Tilbake
    </Link>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "On narrow viewports where the full trail doesn't fit, render a single back-link with a `Link.Icon` instead of a `Breadcrumbs`.",
      },
    },
  },
});

export const WithRouterLink = meta.story({
  args: {
    "aria-label": "Breadcrumbs",
  },
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item asChild>
        <a href="/">Home</a>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item asChild>
        <a href="/studies">Studies</a>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item asChild>
        <a href="/studies/informatics">Informatics</a>
      </Breadcrumbs.Item>
      <Breadcrumbs.Item asChild>
        <a href="/studies/informatics/admission">Admission</a>
      </Breadcrumbs.Item>
    </Breadcrumbs>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Set `asChild` on each item to let a framework router component (e.g. `NextLink`, `react-router` `Link`) render the anchor.",
      },
    },
  },
});
