import type { Meta, StoryObj } from "@storybook/react-vite";
import { StChartSkeleton } from "./st-chart-skeleton";

const meta = {
  title: "Loaders/StChartSkeleton",
  component: StChartSkeleton,
  argTypes: {
    orientation: { control: "select", options: ["vertical", "horizontal"] },
    bars: { control: { type: "number", min: 0, max: 20 } },
    showTitle: { control: "boolean" },
    showAxis: { control: "boolean" },
    showLegend: { control: "boolean" },
    static: { control: "boolean" },
  },
  decorators: [(Story) => <div className="max-w-xl"><Story /></div>],
} satisfies Meta<typeof StChartSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {};
export const Horizontal: Story = { args: { orientation: "horizontal", bars: 5 } };
export const ComLegenda: Story = { args: { showLegend: true } };
export const SemCabecalho: Story = { args: { showTitle: false, showAxis: false } };
export const Estatico: Story = { args: { static: true } };
export const Decorativo: Story = { args: { decorative: true } };
