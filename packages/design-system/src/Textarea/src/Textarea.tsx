import { clsx } from "clsx/lite";
import { useContext, type Ref, type TextareaHTMLAttributes } from "react";
import type { Size } from "../../../types";
import { FieldContext } from "../../Field/src/FieldContext";
import "./textarea.css";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: Size;
  ref?: Ref<HTMLTextAreaElement>;
}

export const Textarea = ({ ref, size, className, ...rest }: TextareaProps) => {
  const field = useContext(FieldContext);
  return (
    <textarea
      id={field?.id}
      aria-describedby={field?.["aria-describedby"]}
      aria-errormessage={field?.["aria-errormessage"]}
      aria-invalid={field?.["aria-invalid"]}
      disabled={field?.disabled}
      readOnly={field?.readOnly}
      data-size={size ?? field?.size ?? "medium"}
      {...rest}
      ref={ref}
      className={clsx("sd3-textarea", className)}
    />
  );
};
Textarea.displayName = "Textarea";
