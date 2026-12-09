import { InfoIcon, BookIcon, UserProfileCircleIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { TagStatus, TagStatusProps } from "../index";

const meta = preview.type<{ args: TagStatusProps }>().meta({
  title: "SDS/Components/Tag/Status",
  component: TagStatus,
  parameters: {
    docs: {
      description: {
        component:
          "**Note:** The `info`, `warning`, `success`, and `critical` variants include predefined icons to ensure consistent visual communication. Custom icons should only be used with the `brand` and `neutral` variants, which don't have default icons.",
      },
    },
  },
  argTypes: {
    children: {
      control: { type: "text" },
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
});

export const Default = meta.story({
  args: {
    children: "Status",
    variant: "brand",
    visibility: "subtle",
  },
});

export const IconLeft = meta.story({
  args: {
    ...Default.input.args,
    icon: <InfoIcon />,
  },
});

export const AllVariantsDefault = meta.story({
  render: () => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      <TagStatus variant="brand">brand</TagStatus>
      <TagStatus variant="neutral">neutral</TagStatus>
      <TagStatus variant="info">info</TagStatus>
      <TagStatus variant="warning">warning</TagStatus>
      <TagStatus variant="success">success</TagStatus>
      <TagStatus variant="critical">critical</TagStatus>
    </div>
  ),
});

export const AllVariantsStrongVisibility = meta.story({
  render: () => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      <TagStatus variant="brand" visibility="strong">
        brand
      </TagStatus>
      <TagStatus variant="neutral" visibility="strong">
        neutral
      </TagStatus>
      <TagStatus variant="info" visibility="strong">
        info
      </TagStatus>
      <TagStatus variant="warning" visibility="strong">
        warning
      </TagStatus>
      <TagStatus variant="success" visibility="strong">
        success
      </TagStatus>
      <TagStatus variant="critical" visibility="strong">
        critical
      </TagStatus>
    </div>
  ),
});

export const CustomIconsForBrandAndNeutral = meta.story({
  render: () => (
    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
      <TagStatus variant="brand" icon={<BookIcon />}>
        brand with icon
      </TagStatus>
      <TagStatus variant="neutral" icon={<UserProfileCircleIcon />}>
        neutral with icon
      </TagStatus>
    </div>
  ),
});
