import preview from "../../../../../apps/storybook/.storybook/preview";
import { Label as Component, LabelProps as ComponentProps } from "../index";

const meta = preview.type<{ args: ComponentProps }>().meta({
  title: "SD3/Typography/Label",
  component: Component,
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
