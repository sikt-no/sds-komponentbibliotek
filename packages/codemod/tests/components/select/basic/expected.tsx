import { Field, Select } from "@sikt/sd3-design-system";

export const A = ({ error }: { error?: string }) => (
  <Field className="x"><Field.Label>Country</Field.Label><Field.Description>Where you live</Field.Description>{error && <Field.ValidationMessage>{error}</Field.ValidationMessage>}<Select name="country" onChange={(event) => { const value = event.target.value; return console.log(value); }}><option value="no">Norway</option><optgroup label="Nordic"><option value="se">Sweden</option></optgroup></Select></Field>
);
