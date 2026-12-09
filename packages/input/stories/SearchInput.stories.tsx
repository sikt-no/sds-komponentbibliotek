import { LocationIcon } from "@sikt/sds-icons";
import React, { useState } from "react";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputProps, SearchInput } from "../index";

const meta = preview.type<{ args: InputProps }>().meta({
  title: "SDS/Components/Input/Search",
  component: SearchInput,
});

const SearchInputWrapper = (props: InputProps) => {
  const [value, setValue] = useState("");

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const newValue = event.target.value;
    setValue(newValue);
  };

  const onClick = () => {
    setValue("");
  };

  return (
    <SearchInput
      {...props}
      value={value}
      onChange={handleChange}
      clearActionProps={{
        onClick: onClick,
        "aria-label": "Fjern søketekst",
      }}
    />
  );
};

export const Default = meta.story({
  args: {
    label: "Label",
    actionProps: {
      onClick: () => {
        console.log("search");
      },
      "aria-label": "Search",
      type: "submit",
    },
  },
  render: (args) => <SearchInputWrapper {...args} />,
});

export const WithClearButton = meta.story({
  render: () => (
    <SearchInput
      label="Label"
      value="Value"
      onChange={() => null}
      clearActionProps={{
        onClick: () => {
          console.log("clear");
        },
      }}
    />
  ),
  args: {
    ...Default.input.args,
    icon: <LocationIcon />,
  },
});

export const WithCustomIcon = meta.story({
  args: {
    ...Default.input.args,
    icon: <LocationIcon />,
  },
  render: (args) => <SearchInputWrapper {...args} />,
});

export const WithHelpText = meta.story({
  args: { ...Default.input.args, helpText: "Helpful text" },
  render: (args) => <SearchInputWrapper {...args} />,
});

export const WithError = meta.story({
  args: {
    ...Default.input.args,
    helpText: "Helpful text",
    errorText: "Error: Message",
  },
  render: (args) => <SearchInputWrapper {...args} />,
});
