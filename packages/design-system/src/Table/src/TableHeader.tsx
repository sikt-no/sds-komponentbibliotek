import { clsx } from "clsx/lite";
import type { HTMLAttributes, ReactNode, ThHTMLAttributes } from "react";
import { SizeDensity, TextAlign } from "../../../types";
import { useTableContext } from "./TableContext";

export type TableHeaderScope = "col" | "row";

export interface TableHeaderProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /**
   * Text alignment. Right-aligned headers render a nested `Table.HeaderIcon`
   * before the text; left-aligned headers render it after.
   * @default "left"
   */
  align?: TextAlign;
  /**
   * Overrides the `size` cascaded from the enclosing `<Table>`.
   */
  size?: SizeDensity;
  /**
   * `scope="col"` for column headers in `<thead>`; `scope="row"` for row
   * headers in `<tbody>`. Both affect how screen readers announce the cell.
   * @default "col"
   */
  scope?: TableHeaderScope;
  children?: ReactNode;
}

export const TableHeader = ({
  align = "left",
  size: sizeProp,
  scope = "col",
  className,
  children,
  ...rest
}: TableHeaderProps) => {
  const { size: contextSize } = useTableContext();
  const size = sizeProp ?? contextSize;

  return (
    <th
      scope={scope}
      data-align={align}
      data-size={size}
      className={clsx("sd3-table-header", className)}
      {...rest}
    >
      <span data-part="inner">{children}</span>
    </th>
  );
};

TableHeader.displayName = "Table.Header";

export interface TableHeaderIconProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

export const TableHeaderIcon = ({
  children,
  ...rest
}: TableHeaderIconProps) => (
  <span data-part="icon" {...rest}>
    {children}
  </span>
);

TableHeaderIcon.displayName = "Table.HeaderIcon";
