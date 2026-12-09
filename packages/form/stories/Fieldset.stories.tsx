import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import type { ComponentProps } from "react";
import preview from "../../../apps/storybook/.storybook/preview";
import { CheckboxInput } from "../../checkbox";
import { Fieldset } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Form/Fieldset",
  component: Fieldset,
});

const templateArgs = {
  children: [
    <CheckboxInput
      key={1}
      checked
      label="Checkbox label"
      onChange={() => null}
    />,
  ],
} satisfies Partial<ComponentProps<typeof Fieldset>>;

export const Default = meta.story({
  args: {
    ...templateArgs,
    legend: "Legend",
    errorText: undefined,
    helpText: undefined,
  },
});

export const WithHelpText = meta.story({
  args: {
    ...templateArgs,
    legend: "Legend",
    errorText: undefined,
    helpText: "Helpful text",
  },
});

export const WithError = meta.story({
  args: {
    ...templateArgs,
    legend: "Legend",
    errorText: "Error: Message",
    helpText: "Helpful text",
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    ...templateArgs,
    "aria-labelledby": "rowTitle columnTitle",
  },
  render: (args) => {
    return (
      <Table caption="Fieldset inside Table" showCaption>
        <TableHead>
          <TableRow>
            <TableHeader>Name</TableHeader>
            <TableHeader id="columnTitle">Fieldset</TableHeader>
          </TableRow>
        </TableHead>
        <TableBody>
          <TableRow>
            <TableCell data-th="Name" id="rowTitle">
              Sikt
            </TableCell>
            <TableCell data-th="Fieldset">
              <Fieldset {...args}>
                <CheckboxInput label="Checkbox label" />
              </Fieldset>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});
