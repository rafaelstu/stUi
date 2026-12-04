import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";

const meta = {
  title: "UI/Collapsible",
  component: Collapsible,
  args: { onOpenChange: fn() },
  argTypes: { defaultOpen: { control: "boolean" }, disabled: { control: "boolean" } },
  render: (args) => (
    <Collapsible {...args} className="max-w-sm space-y-2">
      <CollapsibleTrigger render={<Button variant="outline" />}>Detalhes do pedido</CollapsibleTrigger>
      <CollapsibleContent>
        <p className="rounded-md border p-3 text-sm">Entrega prevista em 3 dias úteis.</p>
      </CollapsibleContent>
    </Collapsible>
  ),
} satisfies Meta<typeof Collapsible>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Fechado: Story = {};
export const Aberto: Story = { args: { defaultOpen: true } };
export const Desabilitado: Story = { args: { disabled: true } };
