import preview from "../../../apps/storybook/.storybook/preview";
import { Pagination, PaginationProps } from "../index";

const meta = preview.type<{ args: PaginationProps }>().meta({
  title: "SDS/Components/Pagination",
  component: Pagination,
});

export const Default = meta.story({
  args: {
    "aria-label": "Sample pagination",
    count: 10,
    currentIndex: 0,
    onClick: (event, index: number) => {
      console.log(event, `click handler index ${index}`);
    },
  },
});
