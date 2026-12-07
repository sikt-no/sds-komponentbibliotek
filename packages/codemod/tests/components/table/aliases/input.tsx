import { TableCell as Cell, TableRow, type TableCellProps, type TableRowProps } from "@sikt/sds-table";

const Table = "local";

export const Row = (props: TableCellProps) => (
  <TableRow>
    <Cell data-th={Table} {...props} />
  </TableRow>
);
