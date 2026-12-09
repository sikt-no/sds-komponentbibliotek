import preview from "../../../apps/storybook/.storybook/preview";
import { Paragraph } from "../index";

const meta = preview.meta({
  title: "SDS/Core/Paragraph",
  component: Paragraph,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Regular = meta.story({
  args: {
    children: "Paragraph",
  },
});

export const AsSpan = meta.story({
  args: {
    ...Regular.input.args,
    as: "span",
  },
});

export const AsHeading3 = meta.story({
  args: {
    ...Regular.input.args,
    as: "h3",
  },
});

export const ColorSecondary = meta.story({
  args: {
    ...Regular.input.args,
    color: "secondary",
  },
});

export const ColorCritical = meta.story({
  args: {
    ...Regular.input.args,
    color: "critical",
  },
});
