import { Field, InlineMessage } from "@sikt/sd3-design-system";

export const A = () => (
  <Field id="n"><Field.Label>Name</Field.Label><InlineMessage variant="info">hi</InlineMessage>
    <input id="n" />
  </Field>
);
