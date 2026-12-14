import { clsx } from "clsx/lite";
import { useContext, type ComponentProps, type Ref } from "react";
import type { Size } from "../../../types";
import { FieldContext } from "../../Field/src/FieldContext";
import "./input.css";

export type InputType =
  | "color"
  | "date"
  | "datetime-local"
  | "email"
  | "file"
  | "month"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week";

export interface InputProps extends Omit<
  ComponentProps<"input">,
  "type" | "size"
> {
  type?: InputType;
  size?: Size;
  ref?: Ref<HTMLInputElement>;
}

export const Input = ({
  ref,
  type = "text",
  size,
  className,
  ...rest
}: InputProps) => {
  const field = useContext(FieldContext);
  const { size: fieldSize, ...fieldAttrs } = field ?? {};
  return (
    <input
      {...fieldAttrs}
      ref={ref}
      type={type}
      data-size={size ?? fieldSize ?? "medium"}
      {...rest}
      className={clsx("sd3-input", className)}
    />
  );
};
Input.displayName = "Input";
