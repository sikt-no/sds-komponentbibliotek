import { InfoIcon } from "@sikt/sds-icons";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { Tag } from "../../../index";
import { NavigationCard, NavigationCardProps } from "../index";

const meta = preview.type<{ args: NavigationCardProps }>().meta({
  title: "SD3/NavigationCard",
  component: NavigationCard,
});

export const Default = meta.story({
  args: {
    href: "#route",
    children: [
      <NavigationCard.Icon key={0}>
        <InfoIcon />
      </NavigationCard.Icon>,
      <NavigationCard.Content key={1}>
        <NavigationCard.Heading>Heading</NavigationCard.Heading>
        <NavigationCard.Body>Body</NavigationCard.Body>
      </NavigationCard.Content>,
    ],
  },
});

export const WithTag = meta.story({
  args: {
    href: "#route",
    children: [
      <NavigationCard.Icon key={0}>
        <InfoIcon />
      </NavigationCard.Icon>,
      <NavigationCard.Content key={1}>
        <NavigationCard.Heading>Heading</NavigationCard.Heading>
        <NavigationCard.Body>Body</NavigationCard.Body>
      </NavigationCard.Content>,
      <Tag color="brand" visibility="strong" key={2}>
        Tag
      </Tag>,
    ],
  },
});
