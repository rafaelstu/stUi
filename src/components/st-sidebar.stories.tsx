import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { NAV_DATA_ERP } from "@/demos/_shared/data/navegacao";
import { StSidebar } from "./st-sidebar";

const meta = {
  title: "Navegação/StSidebar",
  component: StSidebar,
  args: {
    data: NAV_DATA_ERP,
    searchShortcut: false,
    onItemClick: fn(),
    onClickFavorite: fn(),
    activeUrl: "/comercial/pedidos",
  },
  decorators: [
    (Story) => (
      <div className="h-[32rem] w-full overflow-hidden">
        <SidebarProvider layout="container" keyboardShortcut={false}>
          <Story />
          <SidebarInset className="p-3">
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
      </div>
    ),
  ],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof StSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ComFavoritos: Story = {
  args: { favorites: ["/financeiro/receber"], showFavoritesGroup: true },
};
export const SemBusca: Story = { args: { showSearch: false } };
export const Carregando: Story = { args: { loading: true } };
export const SemInicio: Story = { args: { homeItem: false } };
