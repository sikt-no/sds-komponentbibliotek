import { Tabs } from "@sikt/sd3-design-system";

const items = [{ id: "a", title: "A", body: "Alpha" }];

export const A = ({ onChange }: { onChange: (i: number) => void }) => (
  <Tabs onValueChange={(value) => onChange(Number(value))}>
    <Tabs.List aria-label="Items">
      {items.map((item, index) => (
        <Tabs.Tab value={String(index)} key={item.id}>{item.title}</Tabs.Tab>
      ))}
    </Tabs.List>
    {items.map((item, i) => (
      <Tabs.Panel value={String(i)} key={item.id}>{item.body}</Tabs.Panel>
    ))}
  </Tabs>
);
