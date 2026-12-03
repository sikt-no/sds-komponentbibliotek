import { InputChip, FilterChip, type FilterChipProps as ChipToggleProps } from "@sikt/sd3-design-system";

export const A = ({ on, ...props }: ChipToggleProps & { on: boolean }) => (
  <>
    <FilterChip pressed={on} onClick={() => {}}>
      Filter
    </FilterChip>
    <FilterChip pressed>On</FilterChip>
    <InputChip onClick={() => {}} className="x">
      Remove me
    </InputChip>
    <InputChip type="submit">Submit</InputChip>
  </>
);
