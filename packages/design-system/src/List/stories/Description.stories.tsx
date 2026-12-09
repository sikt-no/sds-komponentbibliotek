import preview from "../../../../../apps/storybook/.storybook/preview";
import { List, DescriptionProps } from "../index";

const meta = preview.type<{ args: DescriptionProps }>().meta({
  title: "SD3/List/Description",
  component: List.Description,
  subcomponents: { "List.Term": List.Term, "List.Details": List.Details },
});

export const Default = meta.story({
  args: {
    children: [
      <List.Term key={1}>First Term</List.Term>,
      <List.Details key={10}>Description of the first term</List.Details>,
      <List.Term key={2}>Second term</List.Term>,
      <List.Details key={20}>Description of the second term</List.Details>,
    ],
  },
});
