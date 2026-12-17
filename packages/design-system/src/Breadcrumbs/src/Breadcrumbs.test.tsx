import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { Breadcrumbs } from "./Breadcrumbs";

const trail = [
  <Breadcrumbs.Item key="1" href="/">
    Home
  </Breadcrumbs.Item>,
  <Breadcrumbs.Item key="2" href="/library">
    Library
  </Breadcrumbs.Item>,
  <Breadcrumbs.Item key="3" href="/library/data">
    Data
  </Breadcrumbs.Item>,
];

describe("Breadcrumbs", () => {
  describe("a11y", () => {
    it.each(["standard", "compact"] as const)(
      "size=%s is accessible",
      async (size) => {
        const { container } = render(
          <Breadcrumbs aria-label="Breadcrumbs" size={size}>
            {trail}
          </Breadcrumbs>,
        );
        expect(await axe(container)).toHaveNoViolations();
      },
    );
  });

  describe("api", () => {
    it("renders a <nav> with the root class", () => {
      render(<Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>);
      const nav = screen.getByRole("navigation", { name: "Breadcrumbs" });
      expect(nav.tagName).toBe("NAV");
      expect(nav).toHaveClass("sd3-breadcrumbs");
    });

    it("merges className with the root class", () => {
      render(
        <Breadcrumbs aria-label="Breadcrumbs" className="extra">
          {trail}
        </Breadcrumbs>,
      );
      expect(screen.getByRole("navigation")).toHaveClass(
        "sd3-breadcrumbs extra",
      );
    });

    it("passes HTMLAttributes through to the <nav>", () => {
      render(
        <Breadcrumbs aria-label="Breadcrumbs" data-testid="nav" id="crumbs">
          {trail}
        </Breadcrumbs>,
      );
      const nav = screen.getByTestId("nav");
      expect(nav).toHaveAttribute("aria-label", "Breadcrumbs");
      expect(nav).toHaveAttribute("id", "crumbs");
    });

    it("renders an <ol role='list'> (Safari semantics workaround)", () => {
      render(<Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>);
      const list = screen.getByRole("list");
      expect(list.tagName).toBe("OL");
    });

    describe("size", () => {
      it("defaults data-size to 'standard'", () => {
        render(<Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>);
        expect(screen.getByRole("navigation")).toHaveAttribute(
          "data-size",
          "standard",
        );
      });

      it.each(["standard", "compact"] as const)(
        "sets data-size='%s'",
        (size) => {
          render(
            <Breadcrumbs aria-label="Breadcrumbs" size={size}>
              {trail}
            </Breadcrumbs>,
          );
          expect(screen.getByRole("navigation")).toHaveAttribute(
            "data-size",
            size,
          );
        },
      );
    });

    describe("aria-current", () => {
      it("sets aria-current='page' on the last item's <a>", () => {
        render(<Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>);
        const last = screen.getByRole("link", { name: "Data" });
        expect(last).toHaveAttribute("aria-current", "page");
      });

      it("does not set aria-current on non-last items", () => {
        render(<Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>);
        expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute(
          "aria-current",
        );
        expect(
          screen.getByRole("link", { name: "Library" }),
        ).not.toHaveAttribute("aria-current");
      });

      it("sets aria-current='page' when there is a single item", () => {
        render(
          <Breadcrumbs aria-label="Breadcrumbs">
            <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
          </Breadcrumbs>,
        );
        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
          "aria-current",
          "page",
        );
      });
    });

    describe("separators", () => {
      // The last item's separator is hidden via CSS (:last-child).
      it("renders an aria-hidden separator inside each item", () => {
        const { container } = render(
          <Breadcrumbs aria-label="Breadcrumbs">{trail}</Breadcrumbs>,
        );
        const items = container.querySelectorAll('[data-part="item"]');
        expect(items).toHaveLength(3);
        items.forEach((item) => {
          const sep = item.querySelector('[data-part="separator"]');
          expect(sep?.tagName).toBe("SPAN");
          expect(sep).toHaveAttribute("aria-hidden", "true");
        });
      });
    });
  });
});

describe("Breadcrumbs.Item", () => {
  describe("api", () => {
    it("renders as <li data-part='item'> wrapping an <a>", () => {
      render(
        <Breadcrumbs aria-label="Breadcrumbs">
          <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
          <Breadcrumbs.Item href="/library">Library</Breadcrumbs.Item>
        </Breadcrumbs>,
      );
      const link = screen.getByRole("link", { name: "Home" });
      expect(link.tagName).toBe("A");
      const li = link.parentElement;
      expect(li?.tagName).toBe("LI");
      expect(li).toHaveAttribute("data-part", "item");
    });

    it("passes href through to the inner <a>", () => {
      render(
        <Breadcrumbs aria-label="Breadcrumbs">
          <Breadcrumbs.Item href="/home">Home</Breadcrumbs.Item>
          <Breadcrumbs.Item href="/library">Library</Breadcrumbs.Item>
        </Breadcrumbs>,
      );
      expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
        "href",
        "/home",
      );
    });

    it("forwards className onto the inner <a>", () => {
      render(
        <Breadcrumbs aria-label="Breadcrumbs">
          <Breadcrumbs.Item href="/" className="custom-link">
            Home
          </Breadcrumbs.Item>
          <Breadcrumbs.Item href="/library">Library</Breadcrumbs.Item>
        </Breadcrumbs>,
      );
      expect(screen.getByRole("link", { name: "Home" })).toHaveClass(
        "custom-link",
      );
    });

    describe("asChild", () => {
      it("renders the consumer's element as the link and merges props", () => {
        render(
          <Breadcrumbs aria-label="Breadcrumbs">
            <Breadcrumbs.Item asChild>
              <a href="/x" data-test="custom">
                Home
              </a>
            </Breadcrumbs.Item>
            <Breadcrumbs.Item href="/library">Library</Breadcrumbs.Item>
          </Breadcrumbs>,
        );
        const link = screen.getByRole("link", { name: "Home" });
        expect(link.tagName).toBe("A");
        expect(link).toHaveAttribute("href", "/x");
        expect(link).toHaveAttribute("data-test", "custom");
      });

      it("still applies aria-current='page' when asChild is the last item", () => {
        render(
          <Breadcrumbs aria-label="Breadcrumbs">
            <Breadcrumbs.Item href="/">Home</Breadcrumbs.Item>
            <Breadcrumbs.Item asChild>
              <a href="/x">Current</a>
            </Breadcrumbs.Item>
          </Breadcrumbs>,
        );
        expect(screen.getByRole("link", { name: "Current" })).toHaveAttribute(
          "aria-current",
          "page",
        );
      });
    });
  });
});
