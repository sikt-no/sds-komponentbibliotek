import { ToggleSegment, ToggleSegmentOption } from "@sikt/sds-toggle";

export const A = ({ view, onChange }: { view: string; onChange: () => void }) => (
  <ToggleSegment legend="View">
    <ToggleSegmentOption value="list" label="List" checked={view === "list"} onChange={onChange} />
  </ToggleSegment>
);
