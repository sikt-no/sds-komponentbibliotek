import { NavigateToNextIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { Link, LinkProps } from "../index";

const meta = preview.type<{ args: LinkProps }>().meta({
  title: "SDS/Core/Link",
  component: Link,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Default = meta.story({
  args: {
    children: "Link",
    href: "#",
  },
});

export const Navigation = meta.story({
  args: {
    ...Default.input.args,
    isNavigation: true,
  },
});

export const External = meta.story({
  args: {
    ...Default.input.args,
    target: "_blank",
  },
});

export const Phone = meta.story({
  args: {
    ...Default.input.args,
    href: "tel:#",
  },
});

export const Mail = meta.story({
  args: {
    ...Default.input.args,
    href: "mailto:#",
  },
});

export const WithIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <NavigateToNextIcon />,
  },
});

export const ExternalMultiline = meta.story({
  args: {
    ...Default.input.args,
    isExternal: true,
    children: "The market fit team has been doing",
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "10rem" }}>
        Can someone from the shareholder value team deep dive into this and
        report back? I want us to sunset the results-driven ecosystem and run up
        the flagpole the market fit. Once we take ownership of the robust ask,
        the rest is just headcount <Story /> a great job trying to table the
        deep dive.
      </div>
    ),
  ],
});
