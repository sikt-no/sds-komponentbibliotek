import { Button } from "@sikt/sds-button";
import { Link, Heading3 } from "@sikt/sds-core";
import { UnorderedList, ListItem } from "@sikt/sds-list";
import preview from "../../../apps/storybook/.storybook/preview";
import { Footer } from "../index";

const meta = preview.meta({
  title: "SDS/Components/Footer",
  component: Footer,
});

export const Default = meta.story({
  args: {
    lang: "nb",
  },
});

export const WithContent = meta.story({
  args: {
    ...Default.input.args,
    children: [
      <div key={0}>
        <Heading3 size="xxs">Header</Heading3>
        <UnorderedList>
          <ListItem>
            <Link href="#link">Link</Link>
          </ListItem>
          <ListItem>
            <Link href="#link">Link</Link>
          </ListItem>
          <ListItem>
            <Link href="#link">Link</Link>
          </ListItem>
        </UnorderedList>
      </div>,
      <div key={1}>
        <Button>Button</Button>
      </div>,
    ],
  },
});
