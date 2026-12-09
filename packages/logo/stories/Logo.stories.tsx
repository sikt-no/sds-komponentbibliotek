import preview from "../../../apps/storybook/.storybook/preview";
import { Logo } from "../index";

const meta = preview.meta({
  title: "SDS/Logo",
  component: Logo,
});

export const Default = meta.story({
  args: {
    variant: "primary",
  },
});

export const Product = meta.story({
  args: {
    productName: "My product",
  },
});
