import preview from "../../../apps/storybook/.storybook/preview";
import {
  ProgressIndicator,
  ProgressIndicatorProps,
  ProgressStep,
  ProgressStepButton,
  ProgressStepLink,
} from "../index";

const meta = preview.type<{ args: ProgressIndicatorProps }>().meta({
  title: "SDS/Components/ProgressIndicator",
  component: ProgressIndicator,
});

export const Default = meta.story({
  args: {
    heading: <>Second step</>,
    currentIndex: 1,
    children: [
      <ProgressStep key={1}>
        <ProgressStepButton
          onClick={() => {
            console.log("click");
          }}
        >
          First step
        </ProgressStepButton>
      </ProgressStep>,
      <ProgressStep key={2}>
        <ProgressStepLink href="#">Second step</ProgressStepLink>
      </ProgressStep>,
      <ProgressStep key={3}>Third step</ProgressStep>,
      <ProgressStep key={4}>Fourth step</ProgressStep>,
    ],
  },
});

export const WithoutDetails = meta.story({
  args: {
    heading: <>Second step</>,
    currentIndex: 1,
    count: 4,
  },
});

export const Expandable = meta.story({
  args: {
    heading: <>Second step</>,
    currentIndex: 1,
    expandable: true,
    children: [
      <ProgressStep key={1}>
        <ProgressStepButton
          onClick={() => {
            console.log("click");
          }}
        >
          First step
        </ProgressStepButton>
      </ProgressStep>,
      <ProgressStep key={2}>
        <ProgressStepLink href="#">Second step</ProgressStepLink>
      </ProgressStep>,
      <ProgressStep key={3}>Third step</ProgressStep>,
      <ProgressStep key={4}>Fourth step</ProgressStep>,
    ],
  },
});
