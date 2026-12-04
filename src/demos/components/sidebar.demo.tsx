import { useState } from "react";
import { Calendar, FileText, Home, Inbox, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  type SidebarProps,
  type SidebarProviderProps,
} from "@/components/ui/sidebar";
import { DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const ITENS = [
  { title: "Início", icon: Home },
  { title: "Caixa de entrada", icon: Inbox, badge: "8" },
  { title: "Agenda", icon: Calendar },
  { title: "Documentos", icon: FileText },
  { title: "Configurações", icon: Settings },
];

function Frame({
  provider,
  sidebar,
  children,
}: {
  provider?: Partial<SidebarProviderProps>;
  sidebar?: Partial<SidebarProps>;
  children?: React.ReactNode;
}) {
  return (
    <div className="h-[26rem] w-full overflow-hidden">
      <SidebarProvider layout="container" keyboardShortcut={false} {...provider}>
        <Sidebar {...sidebar}>
          <SidebarHeader className="px-3 py-2 text-sm font-semibold">Acme</SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Geral</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {ITENS.map((item, i) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton isActive={i === 0} tooltip={item.title}>
                        <item.icon aria-hidden />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                      {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="px-3 py-2 text-xs text-muted-foreground">Ana Souza</SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset className="p-3">
          <SidebarTrigger />
          <div className="mt-3 text-sm text-muted-foreground">{children ?? "Conteúdo da página"}</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

function Controlled() {
  const [open, setOpen] = useState(true);
  return (
    <div>
      <Frame provider={{ open, onOpenChange: setOpen }} />
      <div className="p-3">
        <DemoValue label="open" value={String(open)} />
      </div>
    </div>
  );
}

export default defineDemo({
  id: "sidebar",
  title: "Sidebar",
  category: "Navegação",
  description: "Primitivos de sidebar (provider, grupos, menus, submenus, trilho e gatilho).",
  components: ["Sidebar", "SidebarProvider", "SidebarMenu", "SidebarTrigger", "SidebarInset"],
  keywords: ["menu lateral", "navegação", "drawer", "painel"],
  sections: [
    { id: "basico", title: "Básico", layout: "full", props: ["layout=\"container\""], render: () => <Frame /> },
    {
      id: "lado-direito",
      title: "Lado direito",
      layout: "full",
      props: ["side=\"right\""],
      render: () => <Frame sidebar={{ side: "right" }} />,
    },
    {
      id: "flutuante",
      title: "Variante flutuante",
      layout: "full",
      props: ["variant=\"floating\""],
      render: () => <Frame sidebar={{ variant: "floating" }} />,
    },
    {
      id: "inset",
      title: "Variante inset",
      layout: "full",
      props: ["variant=\"inset\""],
      render: () => <Frame sidebar={{ variant: "inset" }} />,
    },
    {
      id: "colapsavel-icone",
      title: "Recolhe para ícones",
      layout: "full",
      props: ["collapsible=\"icon\""],
      render: () => <Frame sidebar={{ collapsible: "icon" }} />,
    },
    {
      id: "colapsavel-offcanvas",
      title: "Recolhe para fora da tela",
      layout: "full",
      props: ["collapsible=\"offcanvas\"", "defaultOpen={false}"],
      render: () => <Frame provider={{ defaultOpen: false }} sidebar={{ collapsible: "offcanvas" }} />,
    },
    {
      id: "fixa",
      title: "Sempre visível",
      layout: "full",
      props: ["collapsible=\"none\""],
      render: () => <Frame sidebar={{ collapsible: "none" }} />,
    },
    {
      id: "controlada",
      title: "Controlada",
      layout: "full",
      props: ["open", "onOpenChange"],
      render: () => <Controlled />,
    },
    {
      id: "largura",
      title: "Largura personalizada",
      layout: "full",
      props: ["width=\"20rem\""],
      render: () => <Frame provider={{ width: "20rem" }} />,
    },
    {
      id: "mobile",
      title: "Modo mobile (forçado)",
      layout: "full",
      props: ["isMobile", "mobileTitle"],
      render: () => (
        <Frame provider={{ isMobile: true }} sidebar={{ mobileTitle: "Menu da Acme" }}>
          Abra o menu pelo botão.
        </Frame>
      ),
    },
    {
      id: "submenus-esqueleto",
      title: "Submenus e esqueleto",
      layout: "full",
      props: ["SidebarMenuSub", "SidebarMenuSkeleton"],
      render: () => (
        <div className="h-[26rem] w-full overflow-hidden">
          <SidebarProvider layout="container" keyboardShortcut={false}>
            <Sidebar collapsible="none">
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Relatórios</SidebarGroupLabel>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton>
                        <FileText aria-hidden />
                        <span>Vendas</span>
                      </SidebarMenuButton>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#/sidebar/submenus-esqueleto" isActive>
                            <span>Por período</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#/sidebar/submenus-esqueleto">
                            <span>Por vendedor</span>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroup>
                <SidebarSeparator />
                <SidebarGroup>
                  <SidebarGroupLabel>Carregando</SidebarGroupLabel>
                  <SidebarMenu>
                    {[0, 1, 2].map((i) => (
                      <SidebarMenuItem key={i}>
                        <SidebarMenuSkeleton showIcon />
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
            <SidebarInset className="p-3">Conteúdo da página</SidebarInset>
          </SidebarProvider>
        </div>
      ),
    },
  ],
});
