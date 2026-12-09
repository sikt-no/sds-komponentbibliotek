import preview from "../../../apps/storybook/.storybook/preview";
import { Figure, FigureProps } from "../index";
import siktStol from "./sikt-stol.jpg";

const meta = preview.type<{ args: FigureProps }>().meta({
  title: "SDS/Core/Figure",
  component: Figure,
});

export const Default = meta.story({
  render: (args) => <Figure {...args} style={{ maxWidth: "300px" }} />,
  args: {
    children: [<img src={siktStol} alt="Sikt-stol" key={0} />],
    figCaption: "A chair from Sikt's office",
  },
});

export const AspectRatio16x9 = meta.story({
  ...Default.input,
  args: {
    ...Default.input.args,
    aspectRatio: "16x9",
  },
});
