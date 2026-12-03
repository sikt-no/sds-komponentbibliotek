import { Fieldset, FormField, HelpText, Label, useFieldset } from "@sikt/sds-form";
import "@sikt/sds-form/dist/index.css";

export const A = ({ error, hasError }: { error?: string; hasError: boolean }) => (
  <>
    <FormField label="Name" htmlFor="name" helpText="Full name" errorText={error} postLabelSlot={<button>?</button>} className="x">
      <input id="name" />
    </FormField>
    <Fieldset legend="Choices" helpText="Pick any" name="choices">
      <input type="checkbox" />
    </Fieldset>
    <HelpText>Hint</HelpText>
    <HelpText error id="e">Wrong</HelpText>
    <HelpText error={hasError}>Maybe</HelpText>
    <Label htmlFor="x" text="Email" error>
      <input id="x" />
    </Label>
  </>
);
