import { action } from "storybook/actions";
import preview from "../../../apps/storybook/.storybook/preview";
import { ChipButton, ChipButtonProps } from "../index";

const meta = preview.type<{ args: ChipButtonProps }>().meta({
  title: "SDS/Components/Chip/Button",
  component: ChipButton,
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
    children: "Button",
    onClick: action("onClick"),
  },
});
