import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "./popover";

const meta = {
  title: "UI/Popover",
  component: PopoverContent,
  args: { side: "bottom", align: "center", sideOffset: 4 },
  argTypes: {
    side: { control: "select", options: ["top", "right", "bottom", "left"] },
    align: { control: "select", options: ["start", "center", "end"] },
    sideOffset: { control: "number" },
  },
  decorators: [(Story) => <div className="flex min-h-48 items-center justify-center"><Story /></div>],
  render: (args) => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Abrir popover</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverHeader>
          <PopoverTitle>Dimensões</PopoverTitle>
          <PopoverDescription>Defina as dimensões da camada.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  ),
} satisfies Meta<typeof PopoverContent>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Topo: Story = { args: { side: "top" } };
export const AlinhadoAoInicio: Story = { args: { align: "start" } };
export const Largo: Story = { args: { className: "w-96" } };
