import { ConfirmIcon, SubtractIcon } from "@sikt/sds-icons";
import { type InputHTMLAttributes, type Ref, useEffect, useRef } from "react";

export interface CheckboxControlProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  indeterminate?: boolean;
  ref?: Ref<HTMLInputElement>;
}

export const CheckboxControl = ({
  ref,
  indeterminate,
  ...rest
}: CheckboxControlProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    /* istanbul ignore else */
    if (inputRef.current) {
      inputRef.current.indeterminate = !!indeterminate;
    }
  }, [indeterminate]);

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <span data-part="indicator">
      <input {...rest} ref={setRefs} type="checkbox" data-part="control" />
      <span data-part="mark" data-mark="check">
        <ConfirmIcon />
      </span>
      <span data-part="mark" data-mark="minus">
        <SubtractIcon />
      </span>
    </span>
  );
};
