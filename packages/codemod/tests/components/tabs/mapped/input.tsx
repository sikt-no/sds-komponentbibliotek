import { Tab, TabList, TabPanel, Tabs } from "@sikt/sds-tabs";

const items = [{ id: "a", title: "A", body: "Alpha" }];

export const A = ({ onChange }: { onChange: (i: number) => void }) => (
  <Tabs onValueChange={onChange}>
    <TabList aria-label="Items">
      {items.map((item) => (
        <Tab key={item.id}>{item.title}</Tab>
      ))}
    </TabList>
    {items.map((item, i) => (
      <TabPanel key={item.id}>{item.body}</TabPanel>
    ))}
  </Tabs>
);
