import { Toggle, type ToggleProps as ToggleSwitchProps } from "@sikt/sd3-design-system";

export const A = ({ on, set, first }: { on: boolean; set: () => void; first: boolean }) => (
  <>
    <Toggle checked={on} onChange={set} labelPosition="right">Dark mode</Toggle>
    <Toggle checked={on} onChange={set}><b>Notify</b></Toggle>
    <Toggle checked={on} labelPosition={first ? "left" : "right"} readOnly>Dynamic</Toggle>
    <Toggle aria-labelledby="x" checked={on} onChange={set} />
  </>
);
export type P = ToggleSwitchProps;
