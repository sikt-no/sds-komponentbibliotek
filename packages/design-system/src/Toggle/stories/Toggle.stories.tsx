import { useState } from "react";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Fieldset } from "../../Fieldset";
import { Toggle, type ToggleProps } from "../index";

const meta = preview.type<{ args: ToggleProps }>().meta({
  title: "SD3/Toggle",
  component: Toggle,
  parameters: {
    docs: {
      description: {
        component:
          "Binary on/off switch for an immediate, visible setting change. For values confirmed on form submission, use a checkbox instead.",
      },
    },
  },
  argTypes: {
    children: { control: { type: "text" } },
    labelPosition: {
      control: { type: "inline-radio" },
      options: ["left", "right"],
    },
  },
  args: {
    children: "Varslinger",
  },
});

export const Default = meta.story();

export const Checked = meta.story({
  args: {
    defaultChecked: true,
  },
});

export const LabelOnRight = meta.story({
  args: {
    labelPosition: "right",
  },
});

export const Standalone = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "The switch without a label. Set `aria-label` or wrap it in your own label element.",
      },
    },
  },
  args: {
    children: undefined,
    "aria-label": "Varslinger",
  },
});

export const WithFieldset = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Several independent switches grouped under a `Fieldset`. `Fieldset.Content` owns the stacking and gap.",
      },
    },
  },
  render: () => {
    const [prefs, setPrefs] = useState({
      email: true,
      sms: false,
      push: true,
    });
    return (
      <Fieldset>
        <Fieldset.Legend>Varslinger</Fieldset.Legend>
        <Fieldset.Description>
          Velg hvilke kanaler du vil motta varsler på.
        </Fieldset.Description>
        <Fieldset.Content>
          <Toggle
            checked={prefs.email}
            onChange={(e) => {
              setPrefs((p) => ({ ...p, email: e.target.checked }));
            }}
          >
            E-post
          </Toggle>
          <Toggle
            checked={prefs.sms}
            onChange={(e) => {
              setPrefs((p) => ({ ...p, sms: e.target.checked }));
            }}
          >
            SMS
          </Toggle>
          <Toggle
            checked={prefs.push}
            onChange={(e) => {
              setPrefs((p) => ({ ...p, push: e.target.checked }));
            }}
          >
            Push-varsler
          </Toggle>
        </Fieldset.Content>
      </Fieldset>
    );
  },
});
