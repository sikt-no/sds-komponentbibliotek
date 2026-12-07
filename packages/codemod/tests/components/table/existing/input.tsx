import { Table } from "@sikt/sd3-design-system";
import { Table as SdsTable, TableBody, TableHeader, TableRow } from "@sikt/sds-table";
import type { TableProps } from "@sikt/sds-table";

export const A = ({ rows, title }: { rows: string[]; title: string } & Partial<TableProps>) => (
  <>
    <Table />
    <SdsTable
      caption={title}
      showCaption={true}
      id="t"
    >
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row}>
            <TableHeader className="h">{row}</TableHeader>
          </TableRow>
        ))}
      </TableBody>
    </SdsTable>
  </>
);
