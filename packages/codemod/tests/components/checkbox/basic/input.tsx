import { CheckboxInput, type CheckboxInputProps } from "@sikt/sds-checkbox";
import "@sikt/sds-checkbox/dist/index.css";

export const A = ({ on, set, invalid }: { on: boolean; set: (v: boolean) => void; invalid: boolean }) => (
  <>
    <CheckboxInput label="Accept" checked={on} onChange={(event, isChecked) => set(isChecked)} error />
    <CheckboxInput label={<b>Bold</b>} checked={on} onChange={(e) => e.preventDefault()} error={invalid} indeterminate />
    <CheckboxInput aria-label="Select row" checked={on} error={false} />
  </>
);
export type P = CheckboxInputProps;
