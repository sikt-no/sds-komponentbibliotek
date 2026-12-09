import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import { useArgs } from "storybook/preview-api";
import preview from "../../../apps/storybook/.storybook/preview";
import { Select } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Select",
  component: Select,
});

export const Default = meta.story({
  args: {
    label: "Label",
    options: [
      { label: "First item", value: "1" },
      { label: "Second item", value: "2" },
      { label: "Third item", value: "3" },
    ],
    value: "2",
  },
  render: (args) => {
    const [, setArgs] = useArgs();
    return (
      <Select
        {...args}
        onChange={(event) => {
          console.log(event);
          setArgs({ value: event.target.value });
        }}
      />
    );
  },
});

export const Group = meta.story({
  args: {
    label: "Label",
    options: [
      {
        label: "First group",
        options: [
          { label: "First item", value: "1" },
          { label: "Second item", value: "2" },
          { label: "Third item", value: "3" },
        ],
      },
      {
        label: "Second group",
        options: [
          { label: "First item", value: "4" },
          { label: "Second item", value: "5" },
          { label: "Third item", value: "6" },
        ],
      },
    ],
    value: "2",
  },
  render: (args) => {
    const [, setArgs] = useArgs();
    return (
      <Select
        {...args}
        onChange={(event) => {
          console.log(event);
          setArgs({ value: event.target.value });
        }}
      />
    );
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
    options: Default.input.args.options,
    "aria-labelledby": "rowTitle columnTitle",
  },
  render: (args) => {
    return (
      <Table caption="Select inside Table" showCaption>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader id="columnTitle">Select</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-th="Name" id="rowTitle">
              Sikt
            </TableCell>
            <TableCell data-th="Select">
              <Select {...args} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});
