import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Tab } from "./Tab";
import { TabList } from "./TabList";
import { Tabs } from "./Tabs";

describe("Tab", () => {
  describe("api", () => {
    it("should not render if outside context provider", async () => {
      const spy = jest
        .spyOn(global.console, "warn")
        .mockImplementationOnce(() => jest.fn);
      render(<Tab>Tab 1</Tab>);

      expect(screen.queryByText("Tab 1")).toBeNull();
      expect(spy).toHaveBeenCalled();
    });

    it("should ignore unhandled keys", async () => {
      const user = userEvent.setup();
      render(
        <Tabs isSelectOnFocus>
          <TabList aria-label="tabs">
            <Tab>Tab 1</Tab>
            <Tab>Tab 2</Tab>
          </TabList>
        </Tabs>,
      );

      await user.tab();
      await user.keyboard("[KeyA]");

      expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveFocus();
      expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    });
  });
});
