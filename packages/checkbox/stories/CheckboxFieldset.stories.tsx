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
import { Fieldset } from "../../form";
import { CheckboxInput } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Checkbox/CheckboxFieldset",
  component: Fieldset,
});

const templateArgs = {
  children: [
    <CheckboxInput key={1} checked label="Checkbox label 1" />,
    <CheckboxInput key={2} label="Checkbox label 2" />,
    <CheckboxInput key={3} checked label="Checkbox label 3" />,
  ],
  onChange: console.log,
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
  ...templateArgs,
  args: {
    children: [
      <CheckboxInput
        key={1}
        checked
        label="Checkbox label"
        error
        onChange={() => null}
      />,
    ],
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

export const HorizontalLayout = meta.story({
  args: {
    ...templateArgs,
    children: (
      <div style={{ display: "flex" }}>
        <CheckboxInput key={1} checked label="Checkbox label 1" />
        <CheckboxInput key={2} label="Checkbox label 2" />
        <CheckboxInput key={3} checked label="Checkbox label 3" />
      </div>
    ),
    legend: "Legend",
    errorText: undefined,
    helpText: undefined,
  },
});
