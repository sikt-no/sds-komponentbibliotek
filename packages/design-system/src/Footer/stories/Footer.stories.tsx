import preview from "../../../../../apps/storybook/.storybook/preview";
import { Link, List } from "../../../index";
import { Footer, FooterProps } from "../index";

const meta = preview.type<{ args: FooterProps }>().meta({
  title: "SD3/Footer",
  component: Footer,
});

export const Default = meta.story({
  args: {
    children: [
      <List.Unordered hideListStyle key={0}>
        <List.Item>
          <Link href="#personvern-og-informasjonskapsler">
            Personvern og informasjons&shy;kapsler
          </Link>
        </List.Item>
        <List.Item>
          <Link href="#tilgjengelighetserklæring">
            Tilgjengelighets&shy;erklæring
          </Link>
        </List.Item>
      </List.Unordered>,
    ],
  },
  render: ({ ...args }) => (
    <Footer {...args}>
      <Footer.Link href="//sikt.no">
        <Footer.Logo />
      </Footer.Link>
      {args.children}
    </Footer>
  ),
});
