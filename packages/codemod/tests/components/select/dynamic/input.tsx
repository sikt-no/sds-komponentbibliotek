import { Select, type SelectProps } from "@sikt/sds-select";

export const A = ({ options, onChange }: Pick<SelectProps, "options" | "onChange">) => (
  <>
    <Select aria-labelledby="heading" options={options} onChange={onChange} />
    <Select label={<b>Pick</b>} options={options} onChange={(e) => e.preventDefault()} />
  </>
);
