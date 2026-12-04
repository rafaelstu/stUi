import type { Meta, StoryObj } from "@storybook/react-vite";
import { Home, Inbox, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar";

const meta = {
  title: "Navegação/Sidebar",
  component: Sidebar,
  args: { side: "left", variant: "sidebar", collapsible: "offcanvas" },
  argTypes: {
    side: { control: "inline-radio", options: ["left", "right"] },
    variant: { control: "inline-radio", options: ["sidebar", "floating", "inset"] },
    collapsible: { control: "inline-radio", options: ["offcanvas", "icon", "none"] },
  },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <div className="h-[28rem] w-full overflow-hidden">
      <SidebarProvider layout="container" keyboardShortcut={false}>
        <Sidebar {...args}>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Geral</SidebarGroupLabel>
              <SidebarMenu>
                {[
                  { t: "Início", I: Home },
                  { t: "Caixa de entrada", I: Inbox },
                  { t: "Configurações", I: Settings },
                ].map(({ t, I }, i) => (
                  <SidebarMenuItem key={t}>
                    <SidebarMenuButton isActive={i === 0} tooltip={t}>
                      <I aria-hidden />
                      <span>{t}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        <SidebarInset className="p-3">
          <SidebarTrigger />
        </SidebarInset>
      </SidebarProvider>
    </div>
  ),
} satisfies Meta<typeof Sidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LadoDireito: Story = { args: { side: "right" } };
export const Flutuante: Story = { args: { variant: "floating" } };
export const Inset: Story = { args: { variant: "inset" } };
export const RecolheParaIcones: Story = { args: { collapsible: "icon" } };
export const Fixa: Story = { args: { collapsible: "none" } };
