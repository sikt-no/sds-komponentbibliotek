import type { FormFieldProps } from "@sikt/sds-form";
import { FormField } from "@sikt/sds-form";

export const A = (props: FormFieldProps) => (
  <FormField label="Name" htmlFor="n">
    <input id="n" />
  </FormField>
);
