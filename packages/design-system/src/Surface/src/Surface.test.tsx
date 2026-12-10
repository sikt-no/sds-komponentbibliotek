import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Surface } from "./Surface";

describe("Surface", () => {
  describe("a11y", () => {
    it("should be accessible", async () => {
      const { container } = render(<Surface>Content</Surface>);

      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("api", () => {
    it("should render", () => {
      render(<Surface data-testid="test" />);

      const surface = screen.getByTestId("test");
      expect(surface).toHaveClass("sd3-surface");
      expect(surface).not.toHaveAttribute("data-variant");
    });

    it("should pass through className", () => {
      render(<Surface data-testid="test" className="extra" />);

      expect(screen.getByTestId("test")).toHaveClass("sd3-surface extra");
    });

    it("should render children", () => {
      render(<Surface>Hello</Surface>);

      expect(screen.getByText("Hello")).toBeInTheDocument();
    });
  });

  describe("variant", () => {
    it("should set data-variant when provided", () => {
      render(<Surface data-testid="test" variant="brand" />);

      expect(screen.getByTestId("test")).toHaveAttribute(
        "data-variant",
        "brand",
      );
    });

    it("should omit data-variant when unset", () => {
      render(<Surface data-testid="test" />);

      expect(screen.getByTestId("test")).not.toHaveAttribute("data-variant");
    });
  });

  describe("asChild", () => {
    it("should render as the child element with props merged", () => {
      render(
        <Surface asChild variant="brand">
          <section data-testid="test">Content</section>
        </Surface>,
      );

      const section = screen.getByTestId("test");
      expect(section.tagName).toBe("SECTION");
      expect(section).toHaveClass("sd3-surface");
      expect(section).toHaveAttribute("data-variant", "brand");
    });
  });
});
