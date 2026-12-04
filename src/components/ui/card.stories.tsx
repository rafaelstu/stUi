import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Button } from "./button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const meta = {
  title: "UI/Card",
  component: Card,
  argTypes: { size: { control: "select", options: ["default", "sm"] } },
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Resumo de novembro</CardTitle>
        <CardDescription>Pedidos faturados até hoje</CardDescription>
      </CardHeader>
      <CardContent>R$ 6.108,35</CardContent>
    </Card>
  ),
};

export const Pequeno: Story = { ...Default, args: { size: "sm" } };

export const ComAcaoERodape: Story = {
  render: (args) => (
    <Card {...args}>
      <CardHeader>
        <CardTitle>Plano Empresarial</CardTitle>
        <CardDescription>Renovação em 15/12/2026</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline" onClick={fn()}>Gerenciar</Button>
        </CardAction>
      </CardHeader>
      <CardContent>R$ 499,00/mês</CardContent>
      <CardFooter>
        <Button onClick={fn()}>Fazer upgrade</Button>
      </CardFooter>
    </Card>
  ),
};
