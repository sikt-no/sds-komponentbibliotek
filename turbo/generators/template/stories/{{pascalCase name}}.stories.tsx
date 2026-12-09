import preview from "../../../../../apps/storybook/.storybook/preview";
import { {{pascalCase name}} } from "../index";

const meta = preview.meta({
  title: "SD3/{{pascalCase name}}",
  component: {{pascalCase name}},
});

export const Default = meta.story({
  args: {
  },
});
