import preview from "../../../apps/storybook/.storybook/preview";
import { ScreenReaderOnly, ScreenReaderOnlyProps } from "../index";

const meta = preview.type<{ args: ScreenReaderOnlyProps }>().meta({
  title: "SDS/Core/ScreenReaderOnly",
  component: ScreenReaderOnly,
});

export const Focusable = meta.story({
  args: {
    isFocusable: true,
    children: (
      <a href="#abc" className="sds-typography-link">
        Skip Link
      </a>
    ),
  },
});
