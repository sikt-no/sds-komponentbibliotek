import { Tab, TabList, TabPanel, Tabs } from "@sikt/sds-tabs";
import "@sikt/sds-tabs/dist/index.css";
import { StarIcon } from "@sikt/sds-icons";

export const A = ({ index, setIndex }: { index: number; setIndex: (i: number) => void }) => (
  <Tabs controlledIndex={index} onValueChange={(i) => setIndex(i)} isSelectOnFocus>
    <TabList aria-label="Sections">
      <Tab icon={<StarIcon />}>One</Tab>
      <Tab>Two</Tab>
    </TabList>
    <TabPanel>First</TabPanel>
    <TabPanel className="x">Second</TabPanel>
  </Tabs>
);

export const B = () => (
  <Tabs defaultIndex={1}>
    <TabList aria-label="Other">
      <Tab>One</Tab>
      <Tab>Two</Tab>
    </TabList>
    <TabPanel>First</TabPanel>
    <TabPanel>Second</TabPanel>
  </Tabs>
);
