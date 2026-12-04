import type { Meta, StoryObj } from "@storybook/react-vite";
import { StPageSkeleton } from "./st-page-skeleton";

const meta = {
  title: "Loaders/StPageSkeleton",
  component: StPageSkeleton,
  argTypes: {
    metricsCount: { control: "number" },
    chartCount: { control: "number" },
    listRows: { control: "number" },
    showTitle: { control: "boolean" },
    showFooter: { control: "boolean" },
    static: { control: "boolean" },
    usePageLayout: { control: "boolean" },
  },
  decorators: [(Story) => <div className="h-96 overflow-hidden rounded-lg border"><Story /></div>],
} satisfies Meta<typeof StPageSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComRodape: Story = { args: { showFooter: true } };
export const SoMetricas: Story = { args: { metricsCount: 4, chartCount: 0, listRows: 0 } };
export const SemTitulo: Story = { args: { showTitle: false } };
export const Estatico: Story = { args: { static: true } };
