import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@sikt/sds-table";
import { useState } from "react";
import preview from "../../../apps/storybook/.storybook/preview";
import { RadioFieldset, RadioInput } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Radio/RadioFieldset",
  component: RadioFieldset,
});

export const Default = meta.story({
  args: {
    children: [
      <RadioInput key={1} label="Radio 1" value="1" />,
      <RadioInput key={2} label="Radio 2" value="2" />,
      <RadioInput key={3} label="Radio 3" value="3" />,
    ],
    legend: "Legend",
  },
  render: (args) => {
    const [selected, setSelected] = useState("1");
    return (
      <RadioFieldset
        {...args}
        onChange={(event) => {
          console.log(event);
          setSelected(event.target.value);
        }}
        value={selected}
      >
        {args.children}
      </RadioFieldset>
    );
  },
});

export const WithHelpText = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
  },
  render: (args) => {
    const [selected, setSelected] = useState("2");
    return (
      <RadioFieldset
        {...args}
        onChange={(event) => {
          console.log(event.target.value);
          setSelected(event.target.value);
        }}
        value={selected}
      >
        {args.children}
      </RadioFieldset>
    );
  },
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    errorText: "Error: Message",
    helpText: "Helpful text",
  },
  render: (args) => {
    const [selected, setSelected] = useState("3");
    return (
      <RadioFieldset
        {...args}
        onChange={(event) => {
          console.log(event.target.value);
          setSelected(event.target.value);
        }}
        value={selected}
      >
        {args.children}
      </RadioFieldset>
    );
  },
});

export const WithAriaLabelledby = meta.story({
  args: {
    children: Default.input.args.children,
    "aria-labelledby": "rowTitle columnTitle",
  },
  render: (args) => {
    const [selected, setSelected] = useState("");
    return (
      <Table caption="Radio inside Table" showCaption>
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
              <RadioFieldset
                {...args}
                onChange={(event) => {
                  console.log(event.target.value);
                  setSelected(event.target.value);
                }}
                value={selected}
              >
                <RadioInput label="Radio 1" value="1" />
                <RadioInput label="Radio 2" value="2" />
                <RadioInput label="Radio 3" value="3" />
              </RadioFieldset>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
  },
});

export const HorizontalLayout = meta.story({
  args: {
    children: (
      <div style={{ display: "flex" }}>
        <RadioInput key={1} label="Radio 1" value="1" />
        <RadioInput key={2} label="Radio 2" value="2" />
        <RadioInput key={3} label="Radio 3" value="3" />
      </div>
    ),
    legend: "Legend",
  },
  render: (args) => {
    const [selected, setSelected] = useState("1");
    return (
      <RadioFieldset
        {...args}
        onChange={(event) => {
          console.log(event.target.value);
          setSelected(event.target.value);
        }}
        value={selected}
      >
        {args.children}
      </RadioFieldset>
    );
  },
});
