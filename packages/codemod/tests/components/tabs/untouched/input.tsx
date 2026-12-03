import { Tab, TabLink, TabList, TabPanel, Tabs } from "@sikt/sds-tabs";

export const A = ({ show }: { show: boolean }) => (
  <>
    <Tabs>
      <TabList aria-label="Sections">
        <Tab>One</Tab>
        {show && <Tab>Two</Tab>}
      </TabList>
      <TabPanel>First</TabPanel>
      {show && <TabPanel>Second</TabPanel>}
    </Tabs>
    <TabLink href="/a">Link</TabLink>
  </>
);
