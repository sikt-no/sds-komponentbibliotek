import preview from "../../../../../apps/storybook/.storybook/preview";
import { Button } from "../../../index";
import { Badge, BadgeProps, BadgePositionProps } from "../index";

const meta = preview.type<{ args: BadgeProps }>().meta({
  title: "SD3/Badge",
  component: Badge,
});

export const Default = meta.story({
  args: {
    children: 10,
    maxNumber: 9,
    "aria-label": "10 nye meldinger",
  },
});

export const IsDot = meta.story({
  args: {
    "aria-label": "Nye meldinger",
  },
});

export const WithPosition = meta
  .type<{ args: Pick<BadgePositionProps, "position" | "anchor"> }>()
  .story({
    args: {
      children: 10,
      maxNumber: 9,
      "aria-label": "10 nye meldinger",
      position: "top-right",
    },
    argTypes: {
      position: {
        control: "select",
        options: ["top-right", "top-left", "bottom-right", "bottom-left"],
      },
      anchor: {
        control: "radio",
        options: ["edge", "inside"],
      },
    },
    render: ({ position, anchor, ...args }) => {
      return (
        <div id="e2e-test" style={{ display: "inline-block", padding: "20px" }}>
          <Badge.Position position={position} anchor={anchor}>
            <Badge {...args} />
            <Button variant="primary-subtle">Meldinger</Button>
          </Badge.Position>
        </div>
      );
    },
  });
