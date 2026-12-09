import { InfoIcon } from "@sikt/sds-icons";
import preview from "../../../apps/storybook/.storybook/preview";
import { TagCategory, TagCategoryProps } from "../index";

const meta = preview.type<{ args: TagCategoryProps }>().meta({
  title: "SDS/Components/Tag/Category",
  component: TagCategory,
  argTypes: {
    category: {
      // Override docgen's "enum" type with "string" so Storybook's mapArgsToTypes
      // coerces URL args like category:7 (number) to "7" (string) before
      // validateOptions runs, which uses strict equality against string options.
      type: { name: "string" },
    },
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
    children: "Category",
    category: "1",
  },
});

export const IconLeft = meta.story({
  args: {
    ...Default.input.args,
    icon: <InfoIcon />,
  },
});
