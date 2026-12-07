import { Table } from "@sikt/sd3-design-system";

export const A = ({ show }: { show: boolean }) => (
  <>
    <Table caption="Spread" {...props} />
    <Table caption="Wrapper" wrapperProps={{ id: "w" }} />
    <Table caption="Dynamic" showCaption={show} />
  </>
);
