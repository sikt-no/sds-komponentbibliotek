import { useState } from "react";
import preview from "../../../apps/storybook/.storybook/preview";
import {
  ToggleSegment,
  ToggleSegmentProps,
  ToggleSegmentOption,
} from "../index";

const meta = preview.type<{ args: ToggleSegmentProps }>().meta({
  title: "SDS/Components/Toggle/ToggleSegment",
  component: ToggleSegment,
  args: { legend: "Toggle segment", children: null },
});

export const Default = meta.story({
  render: (args) => {
    const [checkedOption, setCheckedOption] = useState("1");

    return (
      <ToggleSegment {...args} legend="Toggle segment">
        <ToggleSegmentOption
          key={0}
          value="1"
          label="L"
          onChange={(e) => {
            setCheckedOption(e.target.value);
          }}
          checked={checkedOption === "1"}
        />
        <ToggleSegmentOption
          key={1}
          value="2"
          label="Label"
          onChange={(e) => {
            setCheckedOption(e.target.value);
          }}
          checked={checkedOption === "2"}
        />
        <ToggleSegmentOption
          key={2}
          value="3"
          label="Very long long label"
          onChange={(e) => {
            setCheckedOption(e.target.value);
          }}
          checked={checkedOption === "3"}
        />
      </ToggleSegment>
    );
  },
});

export const WithFixedWidth = Default.extend({
  args: {
    variant: "fixed",
  },
});

export const WithVerticalOrientation = Default.extend({
  args: {
    orientation: "vertical",
  },
});
