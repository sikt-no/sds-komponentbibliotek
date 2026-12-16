import { ArchiveIcon } from "@sikt/sds-icons";
import { RadioFieldset } from "@sikt/sds-radio";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import { FilterListItem } from "./FilterListItem";

describe("FilterListItem", () => {
  describe("a11y", () => {
    it("should be accessible", async () => {
      const { container } = render(
        <FilterListItem
          type="checkbox"
          label="Has good grades"
          value="hasGoodGrades"
          onChange={(event) => {
            console.log(event.target.value);
          }}
          count={3}
        />,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("api", () => {
    it("should handle change with checkbox", async () => {
      const user = userEvent.setup();
      let value = "false";

      render(
        <FilterListItem
          type="checkbox"
          label="Has good grades"
          value="true"
          onChange={(event) => {
            value = event.target.value;
          }}
        />,
      );

      expect(screen.getByLabelText("Has good grades")).toBeInTheDocument();
      expect(value).toBe("false");
      await user.click(screen.getByLabelText("Has good grades"));
      expect(value).toBe("true");
    });

    it("should handle change with radio", async () => {
      const user = userEvent.setup();
      let value = "sweden";

      render(
        <RadioFieldset
          onChange={(event) => {
            value = event.target.value;
          }}
        >
          <FilterListItem
            type="radio"
            label="Norway"
            value="norway"
            count={0}
          />
        </RadioFieldset>,
      );

      expect(screen.getByLabelText("Norway (0)")).toBeInTheDocument();
      expect(value).toBe("sweden");
      await user.click(screen.getByLabelText("Norway (0)"));
      expect(value).toBe("norway");
    });

    it("should render icon with label and count", () => {
      const { container } = render(
        <FilterListItem
          type="checkbox"
          label="Archived"
          value="archived"
          icon={<ArchiveIcon />}
          count={3}
        />,
      );

      expect(screen.getByLabelText("Archived (3)")).toBeInTheDocument();
      expect(
        container.querySelector(".sds-filter-list-icon-label__icon svg"),
      ).toBeInTheDocument();
    });
  });
});
