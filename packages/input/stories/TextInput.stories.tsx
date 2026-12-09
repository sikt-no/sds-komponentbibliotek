import { InfoIcon } from "@sikt/sds-icons";
import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import preview from "../../../apps/storybook/.storybook/preview";
import { TextInput } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Input/Text",
  component: TextInput,
});

export const Default = meta.story({
  args: {
    label: "Label",
    onChange: console.log,
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <InfoIcon />,
  },
});

export const WithHelpText = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    errorText: "Error: Message",
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    "aria-labelledby": "rowTitle columnTitle",
    placeholder: "",
  },
  render: (args) => {
    return (
      <Table caption="TextInput inside Table" showCaption>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader id="columnTitle">Input</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-th="Name" id="rowTitle">
              Sikt
            </TableCell>
            <TableCell data-th="Input">
              <TextInput {...args} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});

export const Readonly = meta.story({
  args: {
    ...Default.input.args,
    value: "Value",
    readOnly: true,
    helpText: "Readonly",
  },
});
