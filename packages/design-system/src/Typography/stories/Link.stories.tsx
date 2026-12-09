import { NavigateToNextIcon } from "@sikt/sds-icons";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Link as Component, LinkProps as ComponentProps } from "../index";

const meta = preview.type<{ args: ComponentProps }>().meta({
  title: "SD3/Typography/Link",
  component: Component,
});

export const Default = meta.story({
  args: {
    children: "Typography",
    href: "#",
  },
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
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
    children: (
      <>
        Typography
        <Component.Icon>
          <NavigateToNextIcon />
        </Component.Icon>
      </>
    ),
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
