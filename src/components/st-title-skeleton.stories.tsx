import type { Meta, StoryObj } from "@storybook/react-vite";
import { StTitleSkeleton } from "./st-title-skeleton";

const meta = {
  title: "Loaders/StTitleSkeleton",
  component: StTitleSkeleton,
  argTypes: {
    showIcon: { control: "boolean" },
    showDescription: { control: "boolean" },
    showMetadata: { control: "boolean" },
    showActions: { control: "boolean" },
    static: { control: "boolean" },
    actionsCount: { control: "number" },
  },
} satisfies Meta<typeof StTitleSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComAcoes: Story = { args: { showActions: true, actionsCount: 3 } };
export const Minimo: Story = { args: { showIcon: false, showDescription: false, showMetadata: false } };
export const Estatico: Story = { args: { static: true } };
export const Decorativo: Story = { args: { decorative: true } };
