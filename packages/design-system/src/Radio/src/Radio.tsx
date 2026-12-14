import { clsx } from "clsx/lite";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import "./radio.css";

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "children"
> {
  /** Label text. */
  children: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export const Radio = ({
  ref,
  className,
  children,
  style,
  ...rest
}: RadioProps) => (
  <label className={clsx("sd3-radio", className)} style={style}>
    <input {...rest} ref={ref} type="radio" data-part="control" />
    {children}
  </label>
);
Radio.displayName = "Radio";
