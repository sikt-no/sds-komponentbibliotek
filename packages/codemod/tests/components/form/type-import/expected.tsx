import { Field } from "@sikt/sd3-design-system";
import type { FieldProps as FormFieldProps } from "@sikt/sd3-design-system";

export const A = (props: FormFieldProps) => (
  <Field id="n"><Field.Label>Name</Field.Label>
    <input id="n" />
  </Field>
);
