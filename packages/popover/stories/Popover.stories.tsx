import preview from "../../../apps/storybook/.storybook/preview";
import { Popover, PopoverProps, Tooltip as TooltipComp } from "../index";

const meta = preview.type<{ args: PopoverProps }>().meta({
  title: "SDS/Components/Popover",
  component: Popover,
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
    children: "Popover",
    target: "Target",
  },
});

export const Abbreviation = meta.story({
  args: {
    children: <abbr>SDS</abbr>,
    target: "Sikt Design System",
  },
});

export const Tooltip = meta.story({
  args: {
    children: "Tooltip",
    target: "Target",
  },
  render: (args) => <TooltipComp {...args} />,
});
