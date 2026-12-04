import type { StNavGroupData } from "@/components/st-nav-group";

/**
 * Menu de exemplo de um ERP fictício, usado nas demos e stories do grupo
 * "Navegação". Os ícones são nomes Lucide (carregados sob demanda).
 */
export const NAV_DATA_ERP: StNavGroupData[] = [
  {
    id: "comercial",
    title: "Comercial",
    keywords: ["vendas", "crm"],
    items: [
      {
        title: "Painel de vendas",
        icon: "layout-dashboard",
        url: "/comercial/painel",
        description: "Indicadores do dia e metas da equipe",
        keywords: ["dashboard", "kpi"],
      },
      {
        title: "Pedidos",
        icon: "shopping-cart",
        url: "/comercial/pedidos",
        badge: 12,
        badgeLabel: "12 pedidos aguardando aprovação",
      },
      {
        title: "Clientes",
        icon: "users",
        items: [
          { title: "Cadastro de clientes", icon: "user-plus", url: "/comercial/clientes" },
          { title: "Segmentação", icon: "boxes", url: "/comercial/clientes/segmentos" },
          {
            title: "Inadimplentes",
            icon: "badge-percent",
            url: "/comercial/clientes/inadimplentes",
            keywords: ["devedores", "atraso"],
          },
        ],
      },
      {
        title: "Relatórios",
        icon: "chart-column",
        items: [
          { title: "Vendas por período", icon: "trending-up", url: "/comercial/relatorios/periodo" },
          { title: "Vendas por vendedor", icon: "users", url: "/comercial/relatorios/vendedor" },
          { title: "Curva ABC", icon: "chart-column", url: "/comercial/relatorios/abc" },
        ],
      },
    ],
  },
  {
    id: "financeiro",
    title: "Financeiro",
    items: [
      {
        title: "Contas a receber",
        icon: "wallet",
        url: "/financeiro/receber",
        keywords: ["boletos", "recebimentos"],
      },
      {
        title: "Contas a pagar",
        icon: "receipt",
        url: "/financeiro/pagar",
        badge: 3,
        badgeLabel: "3 contas vencendo hoje",
      },
      {
        title: "Conciliação bancária",
        icon: "landmark",
        url: "/financeiro/conciliacao",
        keywords: ["extrato", "ofx"],
      },
    ],
  },
  {
    id: "logistica",
    title: "Logística",
    items: [
      { title: "Estoque", icon: "package", url: "/logistica/estoque" },
      { title: "Expedição", icon: "truck", url: "/logistica/expedicao", keywords: ["entregas", "frete"] },
      { title: "Inventário", icon: "clipboard-list", url: "/logistica/inventario" },
    ],
  },
  {
    id: "administracao",
    title: "Administração",
    items: [
      { title: "Usuários e permissões", icon: "shield", url: "/admin/usuarios", keywords: ["acesso", "perfis"] },
      { title: "Integrações", icon: "plug", url: "/admin/integracoes", keywords: ["api", "webhooks"] },
      { title: "Configurações", icon: "settings", url: "/admin/configuracoes" },
    ],
  },
];

/** Menu enxuto (sem subitens) para demos compactas. */
export const NAV_DATA_SIMPLES: StNavGroupData[] = [
  {
    id: "geral",
    title: "Geral",
    items: [
      { title: "Painel", icon: "layout-dashboard", url: "/painel" },
      { title: "Agenda", icon: "calendar", url: "/agenda" },
      { title: "Notificações", icon: "bell", url: "/notificacoes", badge: 5, badgeLabel: "5 notificações não lidas" },
    ],
  },
  {
    id: "documentos",
    title: "Documentos",
    items: [
      { title: "Contratos", icon: "file-text", url: "/documentos/contratos" },
      { title: "Ajuda", icon: "circle-help", url: "/ajuda" },
    ],
  },
];
