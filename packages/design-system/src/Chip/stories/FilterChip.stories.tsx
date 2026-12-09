import { useState } from "react";
import preview from "../../../../../apps/storybook/.storybook/preview";
import { FilterChip, FilterChipProps } from "../index";

const meta = preview.type<{ args: FilterChipProps }>().meta({
  title: "SD3/Chip/FilterChip",
  component: FilterChip,
  parameters: {
    docs: {
      description: {
        component: "Toggle chip. Consumer flips `pressed` on click.",
      },
    },
  },
  argTypes: {
    children: { control: { type: "text" } },
  },
});

export const Default = meta.story({
  args: { children: "Oslo" },
});

export const Multiple = meta.story({
  render: () => {
    const [pressed, setPressed] = useState<Record<string, boolean>>({});
    const labels = ["Oslo", "Bergen", "Trondheim"];
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {labels.map((label) => (
          <FilterChip
            key={label}
            aria-label={`Filtrer på ${label}`}
            pressed={pressed[label] ?? false}
            onClick={() => {
              setPressed((prev) => ({ ...prev, [label]: !prev[label] }));
            }}
          >
            {label}
          </FilterChip>
        ))}
      </div>
    );
  },
});
