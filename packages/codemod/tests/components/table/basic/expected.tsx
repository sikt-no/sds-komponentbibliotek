import { Table } from "@sikt/sd3-design-system";

export const A = () => (
  <Table className="x"><Table.Caption variant="hidden">People</Table.Caption>
    <thead>
      <tr>
        <Table.Header>Name</Table.Header>
        <Table.Header>Age</Table.Header>
      </tr>
    </thead>
    <tbody>
      <tr>
        <Table.Header scope="row">Bill</Table.Header>
        <Table.Cell>37</Table.Cell>
      </tr>
    </tbody>
    <tfoot>
      <tr>
        <Table.Header scope="col">Sum</Table.Header>
        <Table.Cell className="y">37</Table.Cell>
      </tr>
    </tfoot>
  </Table>
);

export const B = () => (
  <Table><Table.Caption variant="under-table"><strong>Visible</strong></Table.Caption>
    <tbody />
  </Table>
);

export const C = () => <Table><Table.Caption variant="hidden">Empty</Table.Caption></Table>;

export const D = () => <Table><Table.Caption variant="hidden">{"a < b"}</Table.Caption></Table>;
