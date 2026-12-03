import { ChipButton, ChipToggle, type ChipToggleProps } from "@sikt/sds-chip";
import "@sikt/sds-chip/dist/index.css";

export const A = ({ on, ...props }: ChipToggleProps & { on: boolean }) => (
  <>
    <ChipToggle checked={on} onClick={() => {}}>
      Filter
    </ChipToggle>
    <ChipToggle checked>On</ChipToggle>
    <ChipButton onClick={() => {}} className="x">
      Remove me
    </ChipButton>
    <ChipButton type="submit">Submit</ChipButton>
  </>
);
