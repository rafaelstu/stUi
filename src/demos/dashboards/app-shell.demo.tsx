import { defineDemo } from "../_shared/types";
import { MobileFrame } from "./dashboard-kit";
import { AppShellDashboard } from "./app-shell";

export default defineDemo({
  id: "dashboard-app-shell",
  title: "App shell / sidebar",
  category: "Dashboards",
  description:
    "Layout de aplicação com StSidebar em modo container ao lado de uma página com StPageLayout; o menu e os filtros recalculam cards, gráfico e tabela.",
  components: ["StSidebar", "SidebarProvider", "SidebarInset", "StPageLayout", "StIndicatorCard", "StBarChart", "StTable", "FloatingLabelInput", "FloatingLabelMultiSelect"],
  keywords: ["app shell", "sidebar", "layout", "erp", "menu lateral"],
  sections: [
    {
      id: "completo",
      title: "Dashboard completo",
      description: "Clique em um item do menu para filtrar pelo módulo; use o botão para recolher a sidebar.",
      props: ['SidebarProvider layout="container"', 'SidebarInset as="div"', 'StSidebar activeUrl'],
      layout: "full",
      render: () => <AppShellDashboard />,
    },
    {
      id: "mobile",
      title: "Variação mobile",
      description: "Coluna de 390px: grids por container query.",
      props: ["pinHeader={false}"],
      keywords: ["celular", "responsivo"],
      layout: "full",
      render: () => (
        <MobileFrame>
          <AppShellDashboard labelSuffix="mobile" pinHeader={false} defaultOpen={false} className="h-[760px]" />
        </MobileFrame>
      ),
    },
    {
      id: "tema-escuro",
      title: "Tema escuro forçado",
      props: ['theme="dark"'],
      keywords: ["dark mode", "escuro"],
      layout: "full",
      render: () => <AppShellDashboard theme="dark" labelSuffix="tema escuro" />,
    },
  ],
});
