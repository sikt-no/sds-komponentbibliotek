import preview from "../../../apps/storybook/.storybook/preview";
import { ButtonLink } from "../../button/index";
import { NavigateToNextCircleIcon } from "../../icons/index";
import { Section, SectionProps } from "../index";

const meta = preview.type<{ args: SectionProps }>().meta({
  title: "SDS/Components/Section",
  component: Section,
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
    headingText: "Header",
    children: "Section content",
  },
});

export const WithCallToAction = meta.story({
  args: {
    headingText: "Header",
    callToAction: (
      <ButtonLink variant="subtle" href="#" icon={<NavigateToNextCircleIcon />}>
        Action
      </ButtonLink>
    ),
  },
});
