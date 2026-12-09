import { useState } from "react";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Fieldset } from "../../Fieldset";
import { RadioCard, type RadioCardProps } from "../index";

const meta = preview.type<{ args: RadioCardProps }>().meta({
  title: "SD3/Radio/RadioCard",
  component: RadioCard,
  parameters: {
    docs: {
      description: {
        component:
          "Bordered card variant of Radio. The whole card is the click target. Nest `<RadioCard.HelpText>` for secondary text.",
      },
    },
  },
  argTypes: {
    children: { control: false },
  },
  args: {
    name: "cities",
    children: "Oslo",
  },
});

export const Default = meta.story();

export const Checked = meta.story({
  args: {
    defaultChecked: true,
    children: (
      <>
        Oslo
        <RadioCard.HelpText>The capital of Norway</RadioCard.HelpText>
      </>
    ),
  },
});

export const WithHelpText = meta.story({
  args: {
    children: (
      <>
        Oslo
        <RadioCard.HelpText>The capital of Norway</RadioCard.HelpText>
      </>
    ),
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
    children: (
      <>
        Oslo
        <RadioCard.HelpText>The capital of Norway</RadioCard.HelpText>
      </>
    ),
  },
});

export const Critical = meta.story({
  args: {
    "aria-invalid": true,
    children: (
      <>
        Oslo
        <RadioCard.HelpText>The capital of Norway</RadioCard.HelpText>
      </>
    ),
  },
});

export const WithFieldset = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Grouped under a `Fieldset` with a legend. `Fieldset.Content` owns the stacking and gap.",
      },
    },
  },
  render: () => {
    const [value, setValue] = useState("oslo");
    const options = [
      {
        value: "oslo",
        label: "Oslo",
        help: "The capital of Norway",
      },
      {
        value: "bergen",
        label: "Bergen",
        help: "Gateway to the Norwegian fjords",
      },
      {
        value: "trondheim",
        label: "Trondheim",
        help: "Historic center of medieval Norway",
      },
    ];
    return (
      <Fieldset>
        <Fieldset.Legend>City</Fieldset.Legend>
        <Fieldset.Content>
          {options.map((o) => (
            <RadioCard
              key={o.value}
              name="city"
              value={o.value}
              checked={value === o.value}
              onChange={(e) => {
                setValue(e.target.value);
              }}
            >
              {o.label}
              <RadioCard.HelpText>{o.help}</RadioCard.HelpText>
            </RadioCard>
          ))}
        </Fieldset.Content>
      </Fieldset>
    );
  },
});
