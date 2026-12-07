import { clsx } from "clsx/lite";
import type { HTMLAttributes, ReactNode, TdHTMLAttributes } from "react";
import { SizeDensity, TextAlign } from "../../../types";
import { useTableContext } from "./TableContext";

export interface TableCellProps extends TdHTMLAttributes<HTMLTableCellElement> {
  /**
   * Text alignment. Numeric columns conventionally right-align.
   * @default "left"
   */
  align?: TextAlign;
  /**
   * Overrides the `size` cascaded from the enclosing `<Table>`.
   */
  size?: SizeDensity;
  children?: ReactNode;
}

export const TableCell = ({
  align = "left",
  size: sizeProp,
  className,
  children,
  ...rest
}: TableCellProps) => {
  const { size: contextSize } = useTableContext();
  const size = sizeProp ?? contextSize;

  return (
    <td
      data-align={align}
      data-size={size}
      className={clsx("sd3-table-cell", className)}
      {...rest}
    >
      {children}
    </td>
  );
};

TableCell.displayName = "Table.Cell";

export interface TableCellLabelProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

export const TableCellLabel = ({ children, ...rest }: TableCellLabelProps) => (
  <span data-part="cell-label" {...rest}>
    {children}
  </span>
);

TableCellLabel.displayName = "Table.CellLabel";

export interface TableCellTextProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
}

export const TableCellText = ({ children, ...rest }: TableCellTextProps) => (
  <span data-part="cell-text" {...rest}>
    {children}
  </span>
);

TableCellText.displayName = "Table.CellText";
