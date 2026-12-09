import { MouseEvent as ReactMouseEvent, useEffect, useState } from "react";
import { action } from "storybook/actions";
import preview from "../../../apps/storybook/.storybook/preview";
import { ChipToggle, ChipToggleProps } from "../index";

const meta = preview.type<{ args: ChipToggleProps }>().meta({
  title: "SDS/Components/Chip/Toggle",
  component: ChipToggle,
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

const Template = {
  render: (args: ChipToggleProps) => {
    const [isChecked, setIsChecked] = useState(args.checked);

    const handleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
      setIsChecked(!isChecked);
      args.onClick?.(event);
    };

    useEffect(() => {
      setIsChecked(args.checked);
    }, [args.checked]);

    return <ChipToggle {...args} onClick={handleClick} checked={isChecked} />;
  },
};

export const Default = meta.story({
  ...Template,
  args: {
    children: "Toggle",
    onClick: action("onClick"),
  },
});
