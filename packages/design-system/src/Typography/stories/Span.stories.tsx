import preview from "../../../../../apps/storybook/.storybook/preview";
import { Span as Component } from "../index";

const meta = preview.meta({
  title: "SD3/Typography/Span",
  component: Component,
  args: { variant: undefined },
  argTypes: {
    variant: {
      control: { type: "inline-radio" },
      options: ["helper", "overline", "interaction"],
    },
    size: {
      control: { type: "inline-radio" },
      options: ["sm", "md", "lg"],
      if: { arg: "variant", eq: "interaction" },
    },
  },
});

export const Default = meta.story({
  args: {
    children: "Typography",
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
