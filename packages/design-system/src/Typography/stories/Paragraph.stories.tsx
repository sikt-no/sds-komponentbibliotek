import preview from "../../../../../apps/storybook/.storybook/preview";
import {
  Paragraph as Component,
  ParagraphProps as ComponentProps,
} from "../index";

const meta = preview.type<{ args: ComponentProps }>().meta({
  title: "SD3/Typography/Paragraph",
  component: Component,
});

export const Default = meta.story({
  args: {
    children: "Typography",
    size: "md",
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
