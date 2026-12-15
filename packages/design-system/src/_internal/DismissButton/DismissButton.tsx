import { CloseIcon } from "@sikt/sds-icons";
import { clsx } from "clsx/lite";
import type { ButtonHTMLAttributes } from "react";
import { Button } from "../../Button/src/Button";
import "./dismiss-button.css";

export interface DismissButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children"
> {
  label: string;
}

export const DismissButton = ({
  label,
  className,
  ...rest
}: DismissButtonProps) => (
  <span data-part="dismiss">
    <Button
      {...rest}
      aria-label={label}
      variant="tertiary"
      size="small"
      className={clsx("sd3-dismiss-button", className)}
    >
      <Button.Icon>
        <CloseIcon />
      </Button.Icon>
    </Button>
  </span>
);
