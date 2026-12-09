import preview from "../../../apps/storybook/.storybook/preview";
import { ListProps, OrderedList, ListItem } from "../index";

const meta = preview.type<{ args: ListProps }>().meta({
  title: "SDS/Components/List/Ordered",
  component: OrderedList,
});

export const List = meta.story({
  args: {
    children: [
      <ListItem key={0}>First Item</ListItem>,
      <ListItem key={1}>Second Item</ListItem>,
      <ListItem key={2}>Third Item</ListItem>,
    ],
  },
});

export const Nested = meta.story({
  args: {
    children: [
      <ListItem key={0}>First Item</ListItem>,
      <ListItem key={1}>
        Second Item
        <OrderedList>
          <ListItem key={20}>First Sub Item</ListItem>
          <ListItem key={21}>Second Sub Item</ListItem>
        </OrderedList>
      </ListItem>,
      <ListItem key={2}>Third Item</ListItem>,
    ],
  },
});
