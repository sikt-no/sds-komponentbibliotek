import { Select, type SelectProps, Field } from "@sikt/sd3-design-system";

export const A = ({ options, onChange }: Pick<SelectProps, "options" | "onChange">) => (
  <>
    <Select aria-labelledby="heading" onChange={(event) => onChange(event, event.target.value)}>{options.map(({ label, ...option }) => <option key={String(option.value ?? label)} {...option}>{label}</option>)}</Select>
    <Field><Field.Label><b>Pick</b></Field.Label><Select onChange={(e) => e.preventDefault()}>{options.map(({ label, ...option }) => <option key={String(option.value ?? label)} {...option}>{label}</option>)}</Select></Field>
  </>
);
