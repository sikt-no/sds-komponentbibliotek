import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import { ChangeEvent, ComponentProps, useEffect, useState } from "react";
import preview from "../../../apps/storybook/.storybook/preview";
import { ToggleSwitch } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Toggle/ToggleSwitch",
  component: ToggleSwitch,
});

const Template = {
  render: (args: ComponentProps<typeof ToggleSwitch>) => {
    const [isChecked, setIsChecked] = useState(args.checked);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;
      setIsChecked(checked);
      args.onChange?.(event);
    };

    useEffect(() => {
      setIsChecked(args.checked);
    }, [args.checked]);

    return (
      <ToggleSwitch {...args} onChange={handleChange} checked={isChecked} />
    );
  },
};

export const Default = meta.story({
  ...Template,
  args: {
    label: "Label",
    checked: true,
  },
});

export const WithoutIcon = meta.story({
  ...Template,
  args: {
    ...Default.input.args,
    showIcons: false,
  },
});

export const WithLabelFirst = meta.story({
  ...Template,
  args: {
    label: "Label",
    checked: true,
    labelFirst: true,
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    "aria-labelledby": "rowTitle columnTitle",
    checked: true,
  },
  render: (args) => {
    return (
      <Table caption="ToggleSwitch inside Table" showCaption>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader id="columnTitle">Active</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-th="Name" id="rowTitle">
              Sikt
            </TableCell>
            <TableCell data-th="Active">
              <ToggleSwitch {...args} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});
