import { useState } from "react";
import { StSidebar, type StSidebarProps } from "@/components/st-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { NAV_DATA_ERP, NAV_DATA_SIMPLES } from "../_shared/data/navegacao";
import { DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

/** Moldura de altura fixa: a sidebar usa `layout="container"` e fica dentro dela. */
function Frame({
  sidebar,
  provider,
  children,
}: {
  sidebar?: Partial<StSidebarProps>;
  provider?: { defaultOpen?: boolean; isMobile?: boolean };
  children?: React.ReactNode;
}) {
  const { log, view } = useDemoLog();
  const [favorites, setFavorites] = useState<string[]>(["/financeiro/receber"]);
  const [active, setActive] = useState("/comercial/pedidos");
  return (
    <div className="flex flex-col">
      <div className="h-[28rem] w-full overflow-hidden">
        <SidebarProvider layout="container" keyboardShortcut={false} {...provider}>
          <StSidebar
            data={NAV_DATA_ERP}
            searchShortcut={false}
            activeUrl={active}
            favorites={favorites}
            onClickFavorite={(url) =>
              setFavorites((p) => (p.includes(url) ? p.filter((u) => u !== url) : [...p, url]))
            }
            onItemClick={(item) => {
              if (item.url) setActive(item.url);
              log(`Clicou em "${item.title}"`);
            }}
            {...sidebar}
          />
          <SidebarInset className="p-3">
            <SidebarTrigger />
            <div className="mt-3 text-sm text-muted-foreground">{children ?? "Conteúdo da página"}</div>
          </SidebarInset>
        </SidebarProvider>
      </div>
      <div className="p-3">{view}</div>
    </div>
  );
}

export default defineDemo({
  id: "st-sidebar",
  title: "StSidebar",
  category: "Navegação",
  description: "Menu lateral completo: grupos recolhíveis, busca, favoritos, item ativo e estados de carregamento.",
  components: ["StSidebar", "StNavGroup"],
  keywords: ["menu", "navegação", "lateral", "sidebar", "busca", "favoritos"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      layout: "full",
      props: ["data", "activeUrl", "onItemClick"],
      render: () => <Frame />,
    },
    {
      id: "simples",
      title: "Menu enxuto",
      layout: "full",
      props: ["data"],
      render: () => <Frame sidebar={{ data: NAV_DATA_SIMPLES, activeUrl: "/painel" }} />,
    },
    {
      id: "favoritos",
      title: "Favoritos",
      layout: "full",
      props: ["favorites", "onClickFavorite", "showFavoritesGroup", "favoritesTitle"],
      keywords: ["favoritar", "estrela"],
      render: () => <Frame sidebar={{ showFavoritesGroup: true, favoritesTitle: "Meus atalhos" }} />,
    },
    {
      id: "sem-busca",
      title: "Sem busca",
      layout: "full",
      props: ["showSearch={false}"],
      render: () => <Frame sidebar={{ showSearch: false }} />,
    },
    {
      id: "busca-personalizada",
      title: "Busca com placeholder e callback",
      layout: "full",
      props: ["searchPlaceholder", "onSearchChange"],
      render: () => <SearchLog />,
    },
    {
      id: "sem-inicio",
      title: "Sem item Início",
      layout: "full",
      props: ["homeItem={false}"],
      render: () => <Frame sidebar={{ homeItem: false }} />,
    },
    {
      id: "inicio-personalizado",
      title: "Início personalizado",
      layout: "full",
      props: ["homeItem"],
      render: () => (
        <Frame sidebar={{ homeItem: { title: "Visão geral", url: "/visao-geral", icon: "layout-dashboard" } }} />
      ),
    },
    {
      id: "cabecalho-rodape",
      title: "Cabeçalho e rodapé",
      layout: "full",
      props: ["navHeader", "navFooter"],
      render: () => (
        <Frame
          sidebar={{
            navHeader: <div className="px-2 py-1 text-sm font-semibold">Acme ERP</div>,
            navFooter: <div className="px-2 py-1 text-xs text-muted-foreground">v2.4.1 · Ana Souza</div>,
          }}
        />
      ),
    },
    {
      id: "carregando",
      title: "Carregando",
      layout: "full",
      props: ["loading", "skeletonCount={8}"],
      render: () => <Frame sidebar={{ loading: true, skeletonCount: 8 }} />,
    },
    {
      id: "recolhida",
      title: "Iniciada recolhida",
      layout: "full",
      props: ["defaultOpen={false}"],
      render: () => <Frame provider={{ defaultOpen: false }}>Use o botão para abrir o menu.</Frame>,
    },
    {
      id: "mobile",
      title: "Modo mobile (forçado)",
      layout: "full",
      props: ["isMobile"],
      description: "O menu abre num painel sobreposto.",
      render: () => <Frame provider={{ isMobile: true }}>Abra o menu pelo botão.</Frame>,
    },
    {
      id: "grupos-controlados",
      title: "Grupos controlados",
      layout: "full",
      props: ["openGroups", "setOpenGroups"],
      render: () => <Controlled />,
    },
  ],
});

function SearchLog() {
  const { log, view } = useDemoLog();
  return (
    <div>
      <div className="h-[28rem] overflow-hidden">
        <SidebarProvider layout="container" keyboardShortcut={false}>
          <StSidebar
            data={NAV_DATA_ERP}
            searchShortcut={false}
            searchPlaceholder="Procurar tela..."
            onSearchChange={(q) => log(`Busca: "${q}"`)}
          />
          <SidebarInset className="p-3">
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
      </div>
      <div className="p-3">{view}</div>
    </div>
  );
}

function Controlled() {
  const [open, setOpen] = useState<Record<string, boolean>>({ comercial: true, financeiro: true });
  return (
    <div>
      <div className="h-[28rem] overflow-hidden">
        <SidebarProvider layout="container" keyboardShortcut={false}>
          <StSidebar data={NAV_DATA_ERP} searchShortcut={false} openGroups={open} setOpenGroups={setOpen} />
          <SidebarInset className="p-3">
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
      </div>
      <div className="p-3">
        <DemoValue label="openGroups" value={open} />
      </div>
    </div>
  );
}
