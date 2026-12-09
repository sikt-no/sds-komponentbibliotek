import preview from "../../../../../apps/storybook/.storybook/preview";
import { Avatar, AvatarProps } from "../index";

const meta = preview.type<{ args: AvatarProps }>().meta({
  title: "SD3/Avatar",
  component: Avatar,
  parameters: {
    docs: {
      description: {
        component:
          "Visual representation of a user — as a photo (via an `<img>` child), coloured initials disc, or generic placeholder icon. Use to identify the person tied to a resource (comment author, profile menu, list row); not intended for decorative imagery.",
      },
    },
  },
});

export const Default = meta.story({
  args: {
    initials: "AL",
    "aria-label": "Ada Lovelace",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Initials. Colour is derived from a stable hash of the initials string; pass an explicit `color` prop to override.",
      },
    },
  },
});

export const Photo = meta.story({
  args: {
    size: "large",
    children: null,
  },
  render: (args: AvatarProps) => (
    <Avatar size={args.size}>
      <img
        src={`${import.meta.env.STORYBOOK_STATIC_URL}/avatar-photo.jpeg`}
        alt="Sven-Åke"
      />
    </Avatar>
  ),
  parameters: {
    docs: {
      description: {
        story:
          "Pass any image element (`<img>`, `next/image`, `<picture>`) as children — the frame crops to a circle via `object-fit: cover`.",
      },
    },
  },
});

export const Placeholder = meta.story({
  args: {
    "aria-label": "Ada Lovelace",
  },
  parameters: {
    docs: {
      description: {
        story:
          "Placeholder icon. Rendered when neither `children` nor `initials` is provided.",
      },
    },
  },
});
