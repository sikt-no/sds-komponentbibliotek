import { clsx } from "clsx/lite";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { CheckboxControl } from "./CheckboxControl";
import "./checkbox.css";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "children"
> {
  /** Label text. */
  children: ReactNode;
  /** Mixed selection — renders a horizontal bar instead of a check. Takes precedence over `checked`. */
  indeterminate?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export const Checkbox = ({
  ref,
  className,
  children,
  style,
  indeterminate,
  ...rest
}: CheckboxProps) => (
  <label className={clsx("sd3-checkbox", className)} style={style}>
    <CheckboxControl {...rest} ref={ref} indeterminate={indeterminate} />
    {children}
  </label>
);
Checkbox.displayName = "Checkbox";
