import { ToggleSegment, ToggleSegmentOption } from "@sikt/sds-toggle";

const options = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
];

export const A = ({ view, setView }: { view: string; setView: (v: string) => void }) => (
  <>
    <ToggleSegment legend="View" variant="fixed">
      <ToggleSegmentOption value="list" label="List" checked={view === "list"} onChange={(_e, v) => setView(String(v))} />
      <ToggleSegmentOption value="grid" label="Grid" checked={view === "grid"} onChange={(_e, v) => setView(String(v))} />
    </ToggleSegment>
    <ToggleSegment aria-labelledby="h">
      {options.map((o) => (
        <ToggleSegmentOption key={o.value} value={o.value} label={o.label} checked={o.value === view} onChange={(_e, v) => setView(String(v))} />
      ))}
    </ToggleSegment>
  </>
);
