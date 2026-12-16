import { fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { axe } from "jest-axe";
import { createRef } from "react";
import { Dialog } from "./Dialog";

describe("Dialog", () => {
  /* This block is needed as there is currently no support for Dialog methods in the testing framework. */
  /* jsdom currently does not support the element: https://github.com/jsdom/jsdom/issues/3294 */
  /* Once resolved, this block can be removed. */
  beforeAll(() => {
    /* eslint-disable @typescript-eslint/no-unsafe-member-access */
    HTMLDialogElement.prototype.show = jest.fn(function () {
      this.open = true;
    });

    HTMLDialogElement.prototype.showModal = jest.fn(function () {
      this.open = true;
    });

    HTMLDialogElement.prototype.close = jest.fn(function () {
      this.open = false;
    });
    /* eslint-enable @typescript-eslint/no-unsafe-member-access */
  });

  describe("a11y", () => {
    it("should be accessible", async () => {
      const headingText = "Test Heading";
      const subheadingText = "Test Subtitle";
      const { container } = render(
        <Dialog
          open
          onClose={jest.fn()}
          heading={headingText}
          subheading={subheadingText}
          closeButtonLabel="Close dialog"
          footer={<button key="primary">Click me!</button>}
        >
          <p>Dialog content</p>
        </Dialog>,
      );

      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("api", () => {
    it("should use aria-label if provided and labelledby and describedby are undefined", () => {
      const ariaLabel = "Dialog ARIA Label";
      render(
        <Dialog
          footer={<button>Click me!</button>}
          heading="Dialog Heading"
          onClose={jest.fn()}
          open
          aria-label={ariaLabel}
          closeButtonLabel="Close dialog"
        >
          <p>Dialog content</p>
        </Dialog>,
      );
      const dialogElement = screen.getByRole("dialog");
      expect(dialogElement).toHaveAttribute("aria-label", ariaLabel);
      expect(dialogElement).not.toHaveAttribute("aria-labelledby");
      expect(dialogElement).not.toHaveAttribute("aria-describedby");
    });

    it("should use heading and subheading as labelledby and describedby if aria-label is not provided", () => {
      const headingText = "Test Heading";
      const subheadingText = "Test Subtitle";

      render(
        <Dialog
          footer={<button>Click me!</button>}
          heading={headingText}
          subheading={subheadingText}
          onClose={jest.fn()}
          closeButtonLabel="Close dialog"
          open
        >
          <p>Dialog content</p>
        </Dialog>,
      );
      const dialogElement = screen.getByRole("dialog");
      const headingsId = screen.getByTestId("headings").id;
      const contentId = screen.getByTestId("content").id;
      expect(dialogElement).not.toHaveAttribute("aria-label");
      expect(dialogElement).toHaveAttribute("aria-labelledby", headingsId);
      expect(dialogElement).toHaveAttribute("aria-describedby", contentId);
    });

    it("renders correctly with heading and close button", async () => {
      const user = userEvent.setup();
      const handleClose = jest.fn();
      const headingText = "Test Heading";
      const closeButtonText = "Close ARIA";
      render(
        <Dialog
          open
          onClose={handleClose}
          heading={headingText}
          closeButtonAriaLabel={closeButtonText}
          footer={<button>Click me!</button>}
        >
          <p>Dialog Content</p>
        </Dialog>,
      );

      // Check if the heading is rendered correctly
      const headingElement = screen.getByRole("heading", { name: headingText });
      expect(headingElement).toBeInTheDocument();

      // Check if the content is rendered correctly
      const contentElement = screen.getByText(/Dialog Content/i);
      expect(contentElement).toBeInTheDocument();

      // Check if the footer is rendered correctly
      const footerButton = screen.getByRole("button", { name: /Click me!/i });
      expect(footerButton).toBeInTheDocument();

      // Check if the close button is rendered correctly
      const closeButton = screen.getByRole("button", {
        name: closeButtonText,
      });
      expect(closeButton).toBeInTheDocument();

      await user.click(closeButton);

      // Check if the onClose function is called
      expect(handleClose).toHaveBeenCalledTimes(1);
    });

    it("hides and shows the close button based on changes to dismissable prop", async () => {
      const handleClose = jest.fn();
      const closeButtonText = "Close";

      const { rerender } = render(
        <Dialog
          closedby="none"
          open
          onClose={handleClose}
          heading="Test heading"
          footer={<button>Click me!</button>}
        >
          <p>Dialog Content</p>
        </Dialog>,
      );

      let closeButton = screen.queryByText(/Close/i);
      expect(closeButton).not.toBeInTheDocument();

      rerender(
        <Dialog
          closeButtonLabel={closeButtonText}
          open
          onClose={handleClose}
          heading="Test heading"
          footer={<button>Click me!</button>}
        >
          <p>Dialog Content</p>
        </Dialog>,
      );

      closeButton = screen.queryByText(/Close/i);
      expect(closeButton).toBeInTheDocument();
    });

    it("opens and closes dialog based on changes to open prop", async () => {
      const handleClose = jest.fn();
      const { rerender } = render(
        <Dialog
          footer={<button>Click me!</button>}
          open={false}
          onClose={handleClose}
          heading="Test heading"
          closeButtonLabel="Close dialog"
        >
          <p>Dialog Content</p>
        </Dialog>,
      );

      const headerElement = screen.getByText(/Test heading/i);

      expect(headerElement).not.toBeVisible();

      rerender(
        <Dialog
          footer={<button>Click me!</button>}
          open
          onClose={handleClose}
          heading="Test heading"
          closeButtonLabel="Close dialog"
        >
          <p>Dialog Content</p>
        </Dialog>,
      );

      expect(headerElement).toBeVisible();
    });
  });

  // jsdom does not fire `cancel` on Escape, so dispatch the close request manually.
  const fireCancel = () => {
    const event = new Event("cancel", { cancelable: true });
    fireEvent(screen.getByRole("dialog"), event);
    return event;
  };

  it("closes dialog on close request (escape key)", () => {
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        onClose={handleClose}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    expect(fireCancel().defaultPrevented).toBe(true);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("does not close non-dismissable dialog on close request (escape key)", () => {
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        closedby="none"
        onClose={handleClose}
        heading="Test heading"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    expect(fireCancel().defaultPrevented).toBe(true);
    expect(handleClose).toHaveBeenCalledTimes(0);
  });

  it("closes on escape keydown inside the dialog and prevents the native close request", async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();
    const handleKeyDown = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        onClose={handleClose}
        onKeyDown={handleKeyDown}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    screen.getByRole("button", { name: "Click me!" }).focus();
    await user.keyboard("[Escape]");
    expect(handleClose).toHaveBeenCalledTimes(1);
    expect(handleKeyDown).toHaveBeenCalledTimes(1);
    const [event] = handleKeyDown.mock.calls[0] as [
      { defaultPrevented: boolean },
    ];
    expect(event.defaultPrevented).toBe(true);
  });

  it("does not prevent default on escape keydown outside the dialog", () => {
    render(
      <Dialog
        open={false}
        onClose={jest.fn()}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    const event = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
      bubbles: true,
    });
    document.body.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  it("calls user onCancel", () => {
    const handleCancel = jest.fn();
    render(
      <Dialog
        open
        onClose={jest.fn()}
        onCancel={handleCancel}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    fireCancel();
    expect(handleCancel).toHaveBeenCalledTimes(1);
  });

  it("closes dialog (modal) when click outside", async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        onClose={handleClose}
        heading="Test heading"
        closeButtonLabel="Close dialog"
        data-testid="test"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );
    screen.getByTestId("test").getBoundingClientRect = jest.fn(
      () =>
        ({
          bottom: 10,
          height: 10,
          left: 10,
          right: 10,
          top: 10,
          width: 10,
        }) as DOMRect,
    );

    await user.click(document.body);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("does not close dialog (non-modal) when click outside", async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        modal={false}
        onClose={handleClose}
        heading="Test heading"
        closeButtonLabel="Close dialog"
        data-testid="test"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );
    screen.getByTestId("test").getBoundingClientRect = jest.fn(
      () =>
        ({
          bottom: 10,
          height: 10,
          left: 10,
          right: 10,
          top: 10,
          width: 10,
        }) as DOMRect,
    );

    await user.click(document.body);

    expect(handleClose).toHaveBeenCalledTimes(0);
  });

  it("forwards ref to the dialog element", () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <Dialog
        ref={ref}
        open
        onClose={jest.fn()}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    expect(ref.current).toBe(screen.getByRole("dialog"));
  });

  it("does not close when user onKeyDown prevents default on escape", async () => {
    const user = userEvent.setup();
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        onClose={handleClose}
        onKeyDown={(event) => {
          event.preventDefault();
        }}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    screen.getByRole("button", { name: "Click me!" }).focus();
    await user.keyboard("[Escape]");
    expect(handleClose).toHaveBeenCalledTimes(0);
  });

  it("does not close non-modal dialog on escape keydown but still prevents default", () => {
    const handleClose = jest.fn();
    render(
      <Dialog
        footer={<button>Click me!</button>}
        open
        modal={false}
        onClose={handleClose}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    const event = new KeyboardEvent("keydown", {
      key: "Escape",
      cancelable: true,
      bubbles: true,
    });
    screen.getByRole("button", { name: "Click me!" }).dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(handleClose).toHaveBeenCalledTimes(0);
  });

  it("should have drawer class names", () => {
    render(
      <Dialog
        open
        drawer="left"
        onClose={jest.fn()}
        heading="Test heading"
        closeButtonLabel="Close dialog"
      >
        <p>Dialog Content</p>
      </Dialog>,
    );

    expect(screen.getByRole("dialog")).toHaveClass(
      "sds-dialog--drawer",
      "sds-dialog--drawer-left",
    );
  });

  it("adds scrollable class when content overflows", () => {
    const props = {
      open: true,
      onClose: jest.fn(),
      heading: "Test heading",
      closeButtonLabel: "Close dialog",
    };
    const { rerender } = render(
      <Dialog {...props}>
        <p>Short</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).not.toHaveClass("sds-dialog--scrollable");

    Object.defineProperty(dialog, "clientHeight", { value: 100 });
    Object.defineProperty(dialog, "scrollHeight", { value: 500 });
    rerender(
      <Dialog {...props}>
        <p>Long</p>
      </Dialog>,
    );

    expect(dialog).toHaveClass("sds-dialog--scrollable");
  });
});
