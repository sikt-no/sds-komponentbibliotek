import preview from "../../../../../apps/storybook/.storybook/preview";
import {
  Heading1 as Component,
  Heading2 as Component2,
  Heading3 as Component3,
  Heading4 as Component4,
  Heading5 as Component5,
  Heading6 as Component6,
  HeadingProps,
} from "../index";

const meta = preview.type<{ args: HeadingProps }>().meta({
  title: "SD3/Typography/Heading",
  component: Component,
});

export const Heading1 = meta.story({
  args: {
    children: "Typography",
    variant: "application",
    size: "xxl",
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

export const Heading2 = meta.story({
  args: {
    ...Heading1.input.args,
    size: "xl",
  },
  argTypes: {
    ...Heading1.input.argTypes,
  },
  render: (args) => <Component2 {...args} />,
});

export const Heading3 = meta.story({
  args: {
    ...Heading1.input.args,
    size: "lg",
  },
  argTypes: {
    ...Heading1.input.argTypes,
  },
  render: (args) => <Component3 {...args} />,
});

export const Heading4 = meta.story({
  args: {
    ...Heading1.input.args,
    size: "md",
  },
  argTypes: {
    ...Heading1.input.argTypes,
  },
  render: (args) => <Component4 {...args} />,
});

export const Heading5 = meta.story({
  args: {
    ...Heading1.input.args,
    size: "sm",
  },
  argTypes: {
    ...Heading1.input.argTypes,
  },
  render: (args) => <Component5 {...args} />,
});

export const Heading6 = meta.story({
  args: {
    ...Heading1.input.args,
    size: "xs",
  },
  argTypes: {
    ...Heading1.input.argTypes,
  },
  render: (args) => <Component6 {...args} />,
});
