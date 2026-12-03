import { Checkbox, type CheckboxProps as CheckboxInputProps } from "@sikt/sd3-design-system";

export const A = ({ on, set, invalid }: { on: boolean; set: (v: boolean) => void; invalid: boolean }) => (
  <>
    <Checkbox checked={on} onChange={(event) => { const isChecked = event.target.checked; return set(isChecked); }} aria-invalid>Accept</Checkbox>
    <Checkbox checked={on} onChange={(e) => e.preventDefault()} aria-invalid={invalid} indeterminate><b>Bold</b></Checkbox>
    <Checkbox aria-label="Select row" checked={on} />
  </>
);
export type P = CheckboxInputProps;
