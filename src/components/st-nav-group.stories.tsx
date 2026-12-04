import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SidebarContent, SidebarProvider, Sidebar } from "@/components/ui/sidebar";
import { NAV_DATA_ERP } from "@/demos/_shared/data/navegacao";
import { StNavGroup } from "./st-nav-group";

const meta = {
  title: "Navegação/StNavGroup",
  component: StNavGroup,
  decorators: [
    (Story) => (
      <div className="h-[28rem] w-72 overflow-hidden">
        <SidebarProvider layout="container" keyboardShortcut={false}>
          <Sidebar collapsible="none">
            <SidebarContent>
              <Story />
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </div>
    ),
  ],
} satisfies Meta<typeof StNavGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    id: NAV_DATA_ERP[0].id,
    title: NAV_DATA_ERP[0].title,
    items: NAV_DATA_ERP[0].items,
    open: true,
    onOpenChange: fn(),
    onItemClick: fn(),
    activeUrl: "/comercial/pedidos",
  },
};
