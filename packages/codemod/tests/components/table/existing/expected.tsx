import { Table } from "@sikt/sd3-design-system";
import type { TableProps } from "@sikt/sd3-design-system";

export const A = ({ rows, title }: { rows: string[]; title: string } & Partial<TableProps>) => (
  <>
    <Table />
    <Table
      id="t"
    ><Table.Caption variant="under-table">{title}</Table.Caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row}>
            <Table.Header scope="row" className="h">{row}</Table.Header>
          </tr>
        ))}
      </tbody>
    </Table>
  </>
);
