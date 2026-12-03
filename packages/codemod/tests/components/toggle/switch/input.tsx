import { ToggleSwitch, type ToggleSwitchProps } from "@sikt/sds-toggle";
import "@sikt/sds-toggle/dist/index.css";

export const A = ({ on, set, first }: { on: boolean; set: () => void; first: boolean }) => (
  <>
    <ToggleSwitch label="Dark mode" checked={on} onChange={set} />
    <ToggleSwitch label={<b>Notify</b>} labelFirst checked={on} onChange={set} showIcons={false} />
    <ToggleSwitch label="Dynamic" labelFirst={first} checked={on} />
    <ToggleSwitch aria-labelledby="x" checked={on} onChange={set} />
  </>
);
export type P = ToggleSwitchProps;
