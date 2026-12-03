import { FormField, HelpText } from "@sikt/sds-form";

export const A = () => (
  <FormField label="Name" htmlFor="n" postLabelSlot={<HelpText>hi</HelpText>}>
    <input id="n" />
  </FormField>
);
