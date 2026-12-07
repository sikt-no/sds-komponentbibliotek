import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeader, TableRow } from "@sikt/sds-table";
import "@sikt/sds-table/dist/index.css";

export const A = () => (
  <Table caption="People" className="x">
    <TableHead>
      <TableRow>
        <TableHeader>Name</TableHeader>
        <TableHeader>Age</TableHeader>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableHeader>Bill</TableHeader>
        <TableCell data-th="Age">37</TableCell>
      </TableRow>
    </TableBody>
    <TableFoot>
      <TableRow>
        <TableHeader scope="col">Sum</TableHeader>
        <TableCell data-th="Age" className="y">37</TableCell>
      </TableRow>
    </TableFoot>
  </Table>
);

export const B = () => (
  <Table caption={<strong>Visible</strong>} showCaption>
    <TableBody />
  </Table>
);

export const C = () => <Table caption="Empty" showCaption={false} />;

export const D = () => <Table caption="a < b" />;
