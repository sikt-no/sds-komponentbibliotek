import { Tabs } from "@sikt/sd3-design-system";
import { StarIcon } from "@sikt/sds-icons";

export const A = ({ index, setIndex }: { index: number; setIndex: (i: number) => void }) => (
  <Tabs value={String(index)} onValueChange={(value) => { const i = Number(value); return setIndex(i); }} activationMode="automatic">
    <Tabs.List aria-label="Sections">
      <Tabs.Tab value="0"><Tabs.Tab.Icon><StarIcon /></Tabs.Tab.Icon>One</Tabs.Tab>
      <Tabs.Tab value="1">Two</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="0">First</Tabs.Panel>
    <Tabs.Panel value="1" className="x">Second</Tabs.Panel>
  </Tabs>
);

export const B = () => (
  <Tabs defaultValue="1">
    <Tabs.List aria-label="Other">
      <Tabs.Tab value="0">One</Tabs.Tab>
      <Tabs.Tab value="1">Two</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="0">First</Tabs.Panel>
    <Tabs.Panel value="1">Second</Tabs.Panel>
  </Tabs>
);
