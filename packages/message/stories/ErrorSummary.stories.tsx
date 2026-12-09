import { Link } from "@sikt/sds-core";
import { UnorderedList, ListItem } from "@sikt/sds-list";
import preview from "../../../apps/storybook/.storybook/preview";
import { ErrorSummary as Component } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Message/Error Summary",
  component: Component,
  subcomponents: { Link, ListItem, UnorderedList },
});

export const ErrorSummary = meta.story({
  args: {
    children: (
      <>
        Message
        <UnorderedList>
          {[1, 2, 3].map((item) => {
            return (
              <ListItem key={item}>
                <Link href={`#${item}`}>Error {item}</Link>
              </ListItem>
            );
          })}
        </UnorderedList>
      </>
    ),
  },
});

export const ErrorSummaryWithSubmit = meta.story({
  args: {
    ...ErrorSummary.input.args,
  },
  render: (args) => {
    return (
      <>
        <Component {...args} id="id" />
        <button
          onClick={() => {
            document.getElementById("id")?.focus();
          }}
        >
          Submit with error
        </button>
      </>
    );
  },
});
