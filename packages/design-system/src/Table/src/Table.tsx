import { clsx } from "clsx/lite";
import { TableHTMLAttributes } from "react";
import { SizeDensity } from "../../../types";
import { TableCaption } from "./TableCaption";
import { TableCell, TableCellLabel, TableCellText } from "./TableCell";
import { TableContext } from "./TableContext";
import { TableHeader, TableHeaderIcon } from "./TableHeader";
import "./table.css";

export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  size?: SizeDensity;
  striped?: boolean;
  dividers?: boolean;
}

const TableRoot = ({
  size = "standard",
  striped = false,
  dividers = true,
  className,
  children,
  ...rest
}: TableProps) => (
  <table
    data-size={size}
    data-striped={striped || undefined}
    data-dividers={dividers || undefined}
    className={clsx("sd3-table", className)}
    {...rest}
  >
    <TableContext.Provider value={{ size }}>{children}</TableContext.Provider>
  </table>
);

TableRoot.displayName = "Table";

export const Table = Object.assign(TableRoot, {
  Caption: TableCaption,
  Header: TableHeader,
  HeaderIcon: TableHeaderIcon,
  Cell: TableCell,
  CellLabel: TableCellLabel,
  CellText: TableCellText,
});
