import { Table as Sd3Table, type TableCellProps } from "@sikt/sd3-design-system";
import { type TableRowProps } from "@sikt/sds-table";

const Table = "local";

export const Row = (props: TableCellProps) => (
  <tr>
    <Sd3Table.Cell {...props} />
  </tr>
);
