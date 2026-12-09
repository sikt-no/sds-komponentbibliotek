import { parseDate } from "@internationalized/date";
import preview from "../../../apps/storybook/.storybook/preview";
import { InputDaterangepicker } from "../index";

const meta = preview.meta({
  title: "SDS/Components/InputDatepicker/InputDaterangepicker",
  component: InputDaterangepicker,
});

export const Default = meta.story({
  args: {
    label: "Label",
    onValueChange: (e) => {
      console.log(e);
    },
  },
});

const yesterday = new Date();
yesterday.setDate(yesterday.getDate() - 1);

export const WithDate = meta.story({
  args: {
    ...Default.input.args,
    value: {
      start: parseDate(yesterday.toISOString().substring(0, 10)),
      end: parseDate(new Date().toISOString().substring(0, 10)),
    },
  },
});

export const WithClearOption = meta.story({
  args: {
    ...Default.input.args,
    clearActionProps: {
      "aria-label": "Clear date",
      onClick: () => {
        console.log("clear");
      },
    },
  },
});
