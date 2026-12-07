import { createContext, useContext } from "react";
import { SizeDensity } from "../../../types";

export interface TableContextValue {
  size: SizeDensity;
}

export const TableContext = createContext<TableContextValue | null>(null);

export const useTableContext = (): TableContextValue => {
  const context = useContext(TableContext);
  if (context === null) {
    throw new Error(
      "Table.Header and Table.Cell must be rendered inside a <Table>.",
    );
  }
  return context;
};
