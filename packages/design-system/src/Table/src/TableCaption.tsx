import { clsx } from "clsx/lite";
import type { HTMLAttributes, ReactNode } from "react";

export type TableCaptionVariant = "heading" | "under-table" | "hidden";

export interface TableCaptionProps extends HTMLAttributes<HTMLTableCaptionElement> {
  /**
   * How the caption is presented. `"heading"` reads as a headline above the
   * data; `"under-table"` is small and centered below it; `"hidden"` keeps
   * the accessible name but removes the caption from view.
   * @default "heading"
   */
  variant?: TableCaptionVariant;
  children: ReactNode;
}

export const TableCaption = ({
  variant = "heading",
  className,
  children,
  ...rest
}: TableCaptionProps) => (
  <caption
    data-variant={variant}
    className={clsx(
      "sd3-table-caption",
      variant === "hidden" && "sd3-visually-hidden",
      className,
    )}
    {...rest}
  >
    {children}
  </caption>
);

TableCaption.displayName = "Table.Caption";
