import { Link } from "@sikt/sds-core";
import { ApplicationStatus } from "@sikt/sds-message";
import preview from "../../../apps/storybook/.storybook/preview";
import { Header } from "../index";
import "@sikt/sds-message/dist/index.css";

const meta = preview.meta({
  title: "SDS/Components/Header",
  component: Header,
});

export const Default = meta.story({
  args: {
    logoLink: <Link href="//sikt.no">will be overwritten</Link>,
  },
});

export const WithProductName = meta.story({
  args: {
    ...Default.input.args,
    logoText: "My product",
  },
});

export const WithSlots = meta.story({
  args: {
    ...Default.input.args,
    leftSlot: <div>Foo</div>,
    rightSlot: <div>Bar</div>,
    children: <div>Baz</div>,
  },
});

export const WithApplicationStatus = meta.story({
  args: {
    ...Default.input.args,
    applicationStatus: (
      <ApplicationStatus variant="warning">Status message</ApplicationStatus>
    ),
  },
});
