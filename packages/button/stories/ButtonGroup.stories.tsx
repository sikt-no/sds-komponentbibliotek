import preview from "../../../apps/storybook/.storybook/preview";
import { NavigateToNextIcon, NavigateToPreviousIcon } from "../../icons/index";
import { Button, ButtonGroup, ButtonGroupProps } from "../index";

const meta = preview.type<{ args: ButtonGroupProps }>().meta({
  title: "SDS/Components/Button/ButtonGroup",
  component: ButtonGroup,
});

export const Default = meta.story({
  args: {
    children: (
      <>
        <Button
          icon={<NavigateToPreviousIcon />}
          iconVariant="left"
          variant="critical"
        >
          Critical
        </Button>
        <Button>Subtle</Button>
        <Button icon={<NavigateToNextIcon />} variant="strong">
          Strong
        </Button>
      </>
    ),
  },
});
