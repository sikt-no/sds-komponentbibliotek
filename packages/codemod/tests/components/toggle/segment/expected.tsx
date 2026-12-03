import { ToggleGroup } from "@sikt/sd3-design-system";

const options = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
];

export const A = ({ view, setView }: { view: string; setView: (v: string) => void }) => (
  <>
    <ToggleGroup aria-label="View" value={view} onChange={(v) => setView(String(v))}>
      <ToggleGroup.Item value="list">List</ToggleGroup.Item>
      <ToggleGroup.Item value="grid">Grid</ToggleGroup.Item>
    </ToggleGroup>
    <ToggleGroup value={view} onChange={(v) => setView(String(v))} aria-labelledby="h">
      {options.map((o) => (
        <ToggleGroup.Item value={String(o.value)} key={o.value}>{o.label}</ToggleGroup.Item>
      ))}
    </ToggleGroup>
  </>
);
