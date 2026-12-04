import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "./avatar";

const IMG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#0f4c5c"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#fff">AS</text></svg>',
);

const meta = {
  title: "UI/Avatar",
  component: Avatar,
  argTypes: { size: { control: "select", options: ["sm", "default", "lg"] } },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ComImagem: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarImage src={IMG} alt="Ana Beatriz Souza" />
      <AvatarFallback>AS</AvatarFallback>
    </Avatar>
  ),
};

export const ApenasFallback: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarFallback>CL</AvatarFallback>
    </Avatar>
  ),
};

export const Grande: Story = { ...ApenasFallback, args: { size: "lg" } };
export const Pequeno: Story = { ...ApenasFallback, args: { size: "sm" } };

export const ComBadge: Story = {
  render: (args) => (
    <Avatar {...args}>
      <AvatarFallback>FR</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  ),
};

export const Grupo: Story = {
  render: () => (
    <AvatarGroup>
      {["AS", "CL", "FR"].map((i) => (
        <Avatar key={i}>
          <AvatarFallback>{i}</AvatarFallback>
        </Avatar>
      ))}
      <AvatarGroupCount>+3</AvatarGroupCount>
    </AvatarGroup>
  ),
};
