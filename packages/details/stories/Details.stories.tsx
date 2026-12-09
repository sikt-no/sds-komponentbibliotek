import preview from "../../../apps/storybook/.storybook/preview";
import { Heading3 } from "../../core/index";
import { Details, DetailsProps } from "../index";

const meta = preview.type<{ args: DetailsProps }>().meta({
  title: "SDS/Components/Details",
  component: Details,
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
    children: "Details",
    summary: "Summary",
    size: "large",
  },
});

export const Accordion = meta.story({
  render: () => (
    <div data-testid="test">
      <Details
        summary={<Heading3 size="s">First Summary</Heading3>}
        name="id"
        key={0}
      >
        First Details
      </Details>
      <Details
        summary={<Heading3 size="s">Second Summary</Heading3>}
        name="id"
        key={1}
      >
        Second Details
      </Details>
      <Details
        summary={<Heading3 size="s">Third Summary</Heading3>}
        name="id"
        key={2}
      >
        Third Details
      </Details>
    </div>
  ),
});
