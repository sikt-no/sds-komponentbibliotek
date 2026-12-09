import preview from "../../../../../apps/storybook/.storybook/preview";
import { Fieldset } from "../../Fieldset";
import { Checkbox, type CheckboxProps } from "../index";

const meta = preview.type<{ args: CheckboxProps }>().meta({
  title: "SD3/Checkbox/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component:
          "Single checkbox with an inline label. Use `indeterminate` for a mixed selection; wrap related checkboxes in `Fieldset`.",
      },
    },
  },
  argTypes: {
    children: { control: { type: "text" } },
  },
  args: {
    children: "Godta vilkår",
  },
});

export const Default = meta.story();

export const Checked = meta.story({
  args: {
    defaultChecked: true,
  },
});

export const Indeterminate = meta.story({
  args: {
    indeterminate: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          "The native `<input>` only cycles unchecked↔checked. If you need the tri-state keyboard cycle, drive it from `onChange`.",
      },
    },
  },
});

export const Disabled = meta.story({
  args: {
    disabled: true,
  },
});

export const DisabledChecked = meta.story({
  args: {
    disabled: true,
    defaultChecked: true,
  },
});

export const DisabledIndeterminate = meta.story({
  args: {
    disabled: true,
    indeterminate: true,
  },
});

export const Critical = meta.story({
  args: {
    "aria-invalid": true,
  },
});

export const CriticalChecked = meta.story({
  args: {
    "aria-invalid": true,
    defaultChecked: true,
  },
});

export const WithFieldset = meta.story({
  parameters: {
    docs: {
      description: {
        story:
          "Wrap related checkboxes in `<Fieldset>` for a shared legend, description, and validation message. `<fieldset disabled>` cascades to every nested checkbox.",
      },
    },
  },
  render: () => (
    <Fieldset>
      <Fieldset.Legend>Varsler</Fieldset.Legend>
      <Fieldset.Description>
        Velg hvilke varsler du vil motta på e-post.
      </Fieldset.Description>
      <Fieldset.Content>
        <Checkbox name="varsler" value="nyhetsbrev">
          Nyhetsbrev
        </Checkbox>
        <Checkbox name="varsler" value="oppdateringer">
          Produktoppdateringer
        </Checkbox>
        <Checkbox name="varsler" value="tilbud">
          Tilbud og kampanjer
        </Checkbox>
      </Fieldset.Content>
    </Fieldset>
  ),
});
