import { CloseIcon } from "@sikt/sds-icons";
import { clsx } from "clsx/lite";
import type { ButtonHTMLAttributes, Ref } from "react";
import type { SizeDensity } from "../../../types";
import "./chip.css";

export interface InputChipProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type"
> {
  size?: SizeDensity;
  ref?: Ref<HTMLButtonElement>;
}

const closeIcon = <CloseIcon />;

export const InputChip = ({
  ref,
  size = "standard",
  className,
  children,
  ...rest
}: InputChipProps) => (
  <button
    className={clsx("sd3-chip", className)}
    data-chip="input"
    data-size={size}
    type="button"
    {...rest}
    ref={ref}
  >
    <span data-part="label">{children}</span>
    <span data-part="icon">{closeIcon}</span>
  </button>
);
