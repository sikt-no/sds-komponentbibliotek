import preview from "../../../apps/storybook/.storybook/preview";
import {
  NavigateToNextIcon,
  IconProps,
  LinkedInLogo as LinkedInLogoIcon,
  LogoIconsProps,
  SpinnerIcon,
} from "../index";

const meta = preview.meta({
  title: "SDS/Icons/Icon",
  component: NavigateToNextIcon,
});

export const ArrowRight = meta.story({
  render: (args: IconProps) => (
    <NavigateToNextIcon {...args} style={{ fontSize: "2rem" }} />
  ),
  args: {},
});

export const Spinner = meta.story({
  render: (args: IconProps) => (
    <SpinnerIcon {...args} style={{ fontSize: "2rem" }} />
  ),
  args: {},
});

export const LinkedInLogo = meta.type<{ args: LogoIconsProps }>().story({
  argTypes: {
    color: {
      options: ["white", "black"],
      control: { type: "radio" },
    },
  },
  render: (args: LogoIconsProps) => (
    <a href="#linkedin">
      Linkedin
      <LinkedInLogoIcon style={{ fontSize: "2rem" }} {...args} />
    </a>
  ),
});
