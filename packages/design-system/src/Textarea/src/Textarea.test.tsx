import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import type { Size } from "../../../types";
import { Field } from "../../Field";
import { Textarea } from "./Textarea";

const sizes: Size[] = ["large", "medium", "small"];

describe("Textarea", () => {
  describe("a11y", () => {
    sizes.forEach((size) => {
      it(`should be accessible at size="${size}"`, async () => {
        const { container } = render(
          <Textarea size={size} aria-label="Kommentar" />,
        );
        expect(await axe(container)).toHaveNoViolations();
      });
    });

    it("should be accessible when disabled", async () => {
      const { container } = render(
        <Textarea aria-label="Kommentar" disabled />,
      );
      expect(await axe(container)).toHaveNoViolations();
    });

    it("should be accessible when readOnly", async () => {
      const { container } = render(
        <Textarea aria-label="Kommentar" readOnly defaultValue="Ada" />,
      );
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("api", () => {
    it("should render a <textarea> with the root class", () => {
      render(<Textarea aria-label="Kommentar" />);
      const textarea = screen.getByRole("textbox", { name: "Kommentar" });
      expect(textarea.tagName).toBe("TEXTAREA");
      expect(textarea).toHaveClass("sd3-textarea");
    });

    it("should merge className with the root class", () => {
      render(<Textarea aria-label="Kommentar" className="custom" />);
      expect(screen.getByRole("textbox")).toHaveClass("sd3-textarea custom");
    });

    describe("size", () => {
      it("should default data-size to 'medium'", () => {
        render(<Textarea aria-label="Kommentar" />);
        expect(screen.getByRole("textbox")).toHaveAttribute(
          "data-size",
          "medium",
        );
      });

      sizes.forEach((size) => {
        it(`should set data-size="${size}"`, () => {
          render(<Textarea aria-label="Kommentar" size={size} />);
          expect(screen.getByRole("textbox")).toHaveAttribute(
            "data-size",
            size,
          );
        });
      });
    });
  });

  describe("inside Field", () => {
    it("should inherit id from Field", () => {
      render(
        <Field id="comment">
          <Field.Label>Kommentar</Field.Label>
          <Textarea />
        </Field>,
      );
      expect(
        screen.getByRole("textbox", { name: "Kommentar" }),
      ).toHaveAttribute("id", "comment");
    });

    it("should inherit size from Field", () => {
      render(
        <Field size="large">
          <Field.Label>Kommentar</Field.Label>
          <Textarea />
        </Field>,
      );
      expect(
        screen.getByRole("textbox", { name: "Kommentar" }),
      ).toHaveAttribute("data-size", "large");
    });

    it("should inherit disabled from Field", () => {
      render(
        <Field disabled>
          <Field.Label>Kommentar</Field.Label>
          <Textarea />
        </Field>,
      );
      expect(screen.getByRole("textbox", { name: "Kommentar" })).toBeDisabled();
    });

    it("should inherit readOnly from Field", () => {
      render(
        <Field readOnly>
          <Field.Label>Kommentar</Field.Label>
          <Textarea defaultValue="Hei" />
        </Field>,
      );
      expect(
        screen.getByRole("textbox", { name: "Kommentar" }),
      ).toHaveAttribute("readonly");
    });

    it("should let explicit props override Field context", () => {
      render(
        <Field id="comment" disabled>
          <Field.Label>Kommentar</Field.Label>
          <Textarea id="override" disabled={false} aria-label="Override" />
        </Field>,
      );
      const textarea = screen.getByRole("textbox", { name: "Override" });
      expect(textarea).toHaveAttribute("id", "override");
      expect(textarea).not.toBeDisabled();
    });

    it("should let explicit size override Field size", () => {
      render(
        <Field size="large">
          <Field.Label>Kommentar</Field.Label>
          <Textarea size="small" />
        </Field>,
      );
      expect(
        screen.getByRole("textbox", { name: "Kommentar" }),
      ).toHaveAttribute("data-size", "small");
    });
  });
});
