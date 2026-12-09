import preview from "../../../apps/storybook/.storybook/preview";
import { Heading1, HeadingProps } from "../index";

const meta = preview.type<{ args: HeadingProps }>().meta({
  title: "SDS/Core/Heading",
  component: Heading1,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Heading = meta.story({
  args: {
    children: "Heading",
  },
});
