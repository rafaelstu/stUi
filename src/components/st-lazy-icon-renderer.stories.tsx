import type { Meta, StoryObj } from "@storybook/react-vite";
import { StLazyIconRenderer } from "./st-lazy-icon-renderer";

const meta = {
  title: "UI/StLazyIconRenderer",
  component: StLazyIconRenderer,
  args: { icon: "house", size: 24 },
  argTypes: { icon: { control: "text" }, size: { control: "number" }, color: { control: "color" } },
} satisfies Meta<typeof StLazyIconRenderer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Lucide: Story = {};
export const Colorido: Story = { args: { icon: "star", color: "#ea580c", size: 40 } };
export const ComRotulo: Story = { args: { icon: "triangle-alert", "aria-label": "Alerta", role: "img" } };
export const FontAwesome: Story = { args: { icon: "fa-solid fa-user", "aria-label": "Usuário" } };
export const Imagem: Story = { args: { icon: "data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Ccircle cx='20' cy='20' r='20' fill='%230f4c5c'/%3E%3C/svg%3E", size: 40, alt: "Círculo" } };
