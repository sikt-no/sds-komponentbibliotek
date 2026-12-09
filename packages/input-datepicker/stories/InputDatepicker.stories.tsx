import { parseDate, parseAbsoluteToLocal } from "@internationalized/date";
import {
  TableHead,
  TableRow,
  TableCell,
  Table,
  TableHeader,
  TableBody,
} from "@sikt/sds-table";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputDatepicker } from "../index";

const meta = preview.meta({
  title: "SDS/Components/InputDatepicker/InputDatepicker",
  component: InputDatepicker,
});

export const Default = meta.story({
  args: {
    label: "Label",
    onValueChange: (e) => {
      console.log(e);
    },
  },
});

export const WithDate = meta.story({
  args: {
    ...Default.input.args,
    value: parseDate(new Date().toISOString().substring(0, 10)),
  },
});

export const WithTime = meta.story({
  args: {
    ...Default.input.args,
    value: parseAbsoluteToLocal(new Date().toISOString()),
    granularity: "minute",
  },
});

export const WithMinAndMaxValue = meta.story({
  args: {
    ...Default.input.args,
    minValue: parseDate(new Date().toISOString().substring(0, 10)),
    maxValue: parseDate(new Date().toISOString().substring(0, 10)),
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

export const WithCustomLocale = meta.story({
  args: {
    ...Default.input.args,
    lang: "en-GB",
  },
});

export const WithClearOption = meta.story({
  args: {
    ...Default.input.args,
    clearActionProps: {
      "aria-label": "Clear date",
      onClick: () => {
        console.log("clear");
      },
    },
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    "aria-labelledby": "rowTitle columnTitle",
  },
  render: (args) => {
    return (
      <Table caption="InputDatepicker inside Table" showCaption>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader id="columnTitle">Date</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-th="Name" id="rowTitle">
              Sikt
            </TableCell>
            <TableCell data-th="Date">
              <InputDatepicker {...args} />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});
