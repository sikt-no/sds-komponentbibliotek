import preview from "../../../apps/storybook/.storybook/preview";
import {
  DescriptionList,
  ListProps,
  DescriptionDetails,
  DescriptionTerm,
} from "../index";

const meta = preview.type<{ args: ListProps }>().meta({
  title: "SDS/Components/List/Description",
  component: DescriptionList,
});

export const List = meta.story({
  args: {
    children: [
      <DescriptionTerm key={1}>First Term</DescriptionTerm>,
      <DescriptionDetails key={10}>
        Description of the first term
      </DescriptionDetails>,
      <DescriptionTerm key={2}>Second term</DescriptionTerm>,
      <DescriptionDetails key={20}>
        Description of the second term
      </DescriptionDetails>,
    ],
  },
});
