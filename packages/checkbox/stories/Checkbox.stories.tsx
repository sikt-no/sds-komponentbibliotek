import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import preview from "../../../apps/storybook/.storybook/preview";
import { CheckboxInput } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Checkbox/Checkbox",
  component: CheckboxInput,
});

export const Checked = meta.story({
  args: {
    checked: true,
    label: "Checked checkbox",
    onChange: console.log,
  },
});

export const Unchecked = meta.story({
  args: {
    checked: false,
    label: "Unchecked checkbox",
  },
});

export const Indeterminate = meta.story({
  args: {
    indeterminate: true,
    label: "Indeterminate checkbox",
  },
});

export const WithAriaLabel = meta.story({
  args: {
    checked: true,
    "aria-label": "Label",
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    checked: true,
    "aria-labelledby": "rowTitle columnTitle",
  },
  render: (args) => {
    return (
      <Table caption="CheckboxInput inside Table" showCaption>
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
              <CheckboxInput {...args} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});
