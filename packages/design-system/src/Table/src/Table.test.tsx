import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import type { ComponentProps, ReactNode } from "react";
import { Table } from "./Table";

const renderTable = (
  cell: ReactNode = <Table.Cell>cell</Table.Cell>,
  tableProps?: Partial<ComponentProps<typeof Table>>,
) =>
  render(
    <Table {...tableProps}>
      <Table.Caption>Example caption</Table.Caption>
      <thead>
        <tr>
          <Table.Header>col</Table.Header>
        </tr>
      </thead>
      <tbody>
        <tr>{cell}</tr>
      </tbody>
    </Table>,
  );

describe("Table", () => {
  describe("a11y", () => {
    it("should be accessible", async () => {
      const { container } = renderTable();

      expect(await axe(container)).toHaveNoViolations();
    });

    it("should be accessible with a hidden caption", async () => {
      const { container } = render(
        <Table>
          <Table.Caption variant="hidden">Example caption</Table.Caption>
          <thead>
            <tr>
              <Table.Header>col</Table.Header>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Table.Cell>cell</Table.Cell>
            </tr>
          </tbody>
        </Table>,
      );

      expect(await axe(container)).toHaveNoViolations();
    });

    it("should be accessible in compact size", async () => {
      const { container } = renderTable(undefined, { size: "compact" });

      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("api", () => {
    it("should render a table + caption", () => {
      const { container } = renderTable();

      expect(container.querySelector("table.sd3-table")).toBeInTheDocument();
      expect(container.querySelector("caption")).toHaveTextContent(
        "Example caption",
      );
    });

    it("should default data-size to 'standard', data-dividers on, and data-striped off", () => {
      const { container } = renderTable();

      const table = container.querySelector("table.sd3-table");

      expect(table).toHaveAttribute("data-size", "standard");
      expect(table).not.toHaveAttribute("data-striped");
      expect(table).toHaveAttribute("data-dividers");
    });

    it.each(["standard", "compact"] as const)(
      "should set data-size='%s' on the table",
      (size) => {
        const { container } = renderTable(undefined, { size });

        expect(container.querySelector("table")).toHaveAttribute(
          "data-size",
          size,
        );
      },
    );

    it("should set data-striped when striped=true", () => {
      const { container } = renderTable(undefined, { striped: true });

      expect(container.querySelector("table")).toHaveAttribute("data-striped");
    });

    it("should remove data-dividers when dividers=false", () => {
      const { container } = renderTable(undefined, { dividers: false });

      expect(container.querySelector("table")).not.toHaveAttribute(
        "data-dividers",
      );
    });

    it("should add sd3-visually-hidden to the caption when variant='hidden'", () => {
      const { container } = render(
        <Table>
          <Table.Caption variant="hidden">Example caption</Table.Caption>
          <thead>
            <tr>
              <Table.Header>col</Table.Header>
            </tr>
          </thead>
          <tbody>
            <tr>
              <Table.Cell>cell</Table.Cell>
            </tr>
          </tbody>
        </Table>,
      );

      expect(container.querySelector("caption")).toHaveClass(
        "sd3-visually-hidden",
      );
    });

    it("should leave the caption visible for other variants", () => {
      const { container } = renderTable();

      expect(container.querySelector("caption")).not.toHaveClass(
        "sd3-visually-hidden",
      );
    });

    it("should forward className to the <table> element and preserve the root class", () => {
      const { container } = renderTable(undefined, {
        className: "custom-table",
      });

      expect(container.querySelector("table")).toHaveClass(
        "sd3-table",
        "custom-table",
      );
    });

    it("should forward rest props to the <table> element", () => {
      const { container } = renderTable(undefined, {
        "aria-describedby": "extra",
      });

      expect(container.querySelector("table")).toHaveAttribute(
        "aria-describedby",
        "extra",
      );
    });
  });
});

describe("Table.Header", () => {
  describe("a11y", () => {
    it.each(["left", "center", "right"] as const)(
      "should be accessible when align='%s'",
      async (align) => {
        const { container } = renderTable(
          <Table.Header align={align}>cell</Table.Header>,
        );

        expect(await axe(container)).toHaveNoViolations();
      },
    );
  });

  describe("api", () => {
    it("should render a <th> with class, defaults, and scope='col'", () => {
      const { container } = renderTable(<Table.Header>col</Table.Header>);

      const ths = container.querySelectorAll("th");
      const th = ths[ths.length - 1];

      expect(th.tagName).toBe("TH");
      expect(th).toHaveClass("sd3-table-header");
      expect(th).toHaveAttribute("scope", "col");
      expect(th).toHaveAttribute("data-align", "left");
      expect(th).toHaveAttribute("data-size", "standard");
    });

    it("should throw when rendered outside a <Table>", () => {
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(jest.fn());

      expect(() =>
        render(
          <table>
            <thead>
              <tr>
                <Table.Header>col</Table.Header>
              </tr>
            </thead>
          </table>,
        ),
      ).toThrow(/inside a <Table>/);

      consoleError.mockRestore();
    });

    it.each(["left", "center", "right"] as const)(
      "should set data-align='%s'",
      (align) => {
        const { container } = renderTable(
          <Table.Header align={align}>col</Table.Header>,
        );

        const ths = container.querySelectorAll("th");
        expect(ths[ths.length - 1]).toHaveAttribute("data-align", align);
      },
    );

    it.each(["col", "row"] as const)("should set scope='%s'", (scope) => {
      const { container } = renderTable(
        <Table.Header scope={scope}>col</Table.Header>,
      );

      const ths = container.querySelectorAll("th");
      expect(ths[ths.length - 1]).toHaveAttribute("scope", scope);
    });

    it("should inherit size from the Table context", () => {
      const { container } = renderTable(<Table.Header>col</Table.Header>, {
        size: "compact",
      });

      const ths = container.querySelectorAll("th");
      expect(ths[ths.length - 1]).toHaveAttribute("data-size", "compact");
    });

    it("should allow per-cell size override", () => {
      const { container } = renderTable(
        <Table.Header size="compact">col</Table.Header>,
      );

      const ths = container.querySelectorAll("th");
      expect(ths[ths.length - 1]).toHaveAttribute("data-size", "compact");
    });

    it("should omit the icon slot by default", () => {
      const { container } = renderTable(<Table.Header>col</Table.Header>);

      expect(container.querySelector('[data-part="icon"]')).toBeNull();
    });

    it("should render Table.HeaderIcon in the icon slot", () => {
      renderTable(
        <Table.Header>
          col
          <Table.HeaderIcon>
            <svg data-testid="sort" />
          </Table.HeaderIcon>
        </Table.Header>,
      );

      expect(screen.getByTestId("sort")).toBeInTheDocument();
    });

    it("should forward className", () => {
      const { container } = renderTable(
        <Table.Header className="custom">col</Table.Header>,
      );

      const ths = container.querySelectorAll("th");
      expect(ths[ths.length - 1]).toHaveClass("sd3-table-header", "custom");
    });
  });
});

describe("Table.Cell", () => {
  describe("a11y", () => {
    it.each(["left", "center", "right"] as const)(
      "should be accessible when align='%s'",
      async (align) => {
        const { container } = renderTable(
          <Table.Cell align={align}>cell</Table.Cell>,
        );

        expect(await axe(container)).toHaveNoViolations();
      },
    );
  });

  describe("api", () => {
    it("should render a <td> with class and defaults", () => {
      const { container } = renderTable(<Table.Cell>cell</Table.Cell>);

      const td = container.querySelector("td");

      expect(td?.tagName).toBe("TD");
      expect(td).toHaveClass("sd3-table-cell");
      expect(td).toHaveAttribute("data-align", "left");
      expect(td).toHaveAttribute("data-size", "standard");
    });

    it("should throw when rendered outside a <Table>", () => {
      const consoleError = jest
        .spyOn(console, "error")
        .mockImplementation(jest.fn());

      expect(() =>
        render(
          <table>
            <tbody>
              <tr>
                <Table.Cell>cell</Table.Cell>
              </tr>
            </tbody>
          </table>,
        ),
      ).toThrow(/inside a <Table>/);

      consoleError.mockRestore();
    });

    it.each(["left", "center", "right"] as const)(
      "should set data-align='%s'",
      (align) => {
        const { container } = renderTable(
          <Table.Cell align={align}>cell</Table.Cell>,
        );

        expect(container.querySelector("td")).toHaveAttribute(
          "data-align",
          align,
        );
      },
    );

    it("should inherit size from the Table context", () => {
      const { container } = renderTable(<Table.Cell>cell</Table.Cell>, {
        size: "compact",
      });

      expect(container.querySelector("td")).toHaveAttribute(
        "data-size",
        "compact",
      );
    });

    it("should allow per-cell size override", () => {
      const { container } = renderTable(
        <Table.Cell size="compact">cell</Table.Cell>,
      );

      expect(container.querySelector("td")).toHaveAttribute(
        "data-size",
        "compact",
      );
    });

    it("should render Table.CellLabel and Table.CellText in their [data-part] spans", () => {
      const { container } = renderTable(
        <Table.Cell>
          <Table.CellLabel>Primary</Table.CellLabel>
          <Table.CellText>Secondary</Table.CellText>
        </Table.Cell>,
      );

      expect(
        container.querySelector('[data-part="cell-label"]'),
      ).toHaveTextContent("Primary");
      expect(
        container.querySelector('[data-part="cell-text"]'),
      ).toHaveTextContent("Secondary");
    });

    it("should render arbitrary children in the slot", () => {
      renderTable(
        <Table.Cell>
          <input type="checkbox" data-testid="check" />
        </Table.Cell>,
      );

      expect(screen.getByTestId("check")).toBeInTheDocument();
    });
  });
});
