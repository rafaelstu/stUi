import { useMemo, useState } from "react";
import { Activity, LayoutDashboard, Wallet } from "lucide-react";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { StSidebar } from "@/components/st-sidebar";
import type { StNavItem } from "@/components/st-nav-group";
import { StIndicatorCard } from "@/components/st-indicator-card";
import { StBarChart } from "@/components/charts/st-bar-chart";
import { StTable } from "@/components/tables/st-table/st-table";
import type { StTableColumnDef } from "@/components/tables/st-table/useStTable";
import { FloatingLabelInput } from "@/components/inputs/floating-label-input";
import { FloatingLabelMultiSelect } from "@/components/inputs/floating-label-multi-select";
import { FloatingLabelAutocomplete } from "@/components/inputs/floating-label-autocomplete";
import { NAV_DATA_ERP } from "@/demos/_shared/data/navegacao";
import { ATIVIDADES, MODULOS, TIPOS_ATIVIDADE, type Atividade } from "@/demos/_shared/data/dashboards/app-shell";
import {
  ChartPanel,
  DashboardFrame,
  Panel,
  contarFiltrosAtivos,
  formatarData,
  formatarMoeda,
  formatarNumero,
  type DashboardBaseProps,
} from "./dashboard-kit";
import { cn } from "@/lib/utils";

const NOME_MODULO = Object.fromEntries(MODULOS.map((m) => [m.id, m.titulo]));

const COLUNAS: StTableColumnDef<Atividade>[] = [
  { accessorKey: "id", header: "Registro" },
  { accessorKey: "data", header: "Data", cell: ({ row }) => formatarData(row.original.data) },
  { accessorKey: "modulo", header: "Módulo", cell: ({ row }) => NOME_MODULO[row.original.modulo] },
  { accessorKey: "tipo", header: "Tipo" },
  { accessorKey: "usuario", header: "Usuário" },
  {
    accessorKey: "valor",
    header: "Valor",
    cell: ({ getValue }) => formatarMoeda(Number(getValue())),
    meta: { numeric: true, align: "right" },
  },
];

export interface AppShellDashboardProps extends DashboardBaseProps {
  /** Mostra a sidebar recolhida na carga (útil em telas estreitas). */
  defaultOpen?: boolean;
}

/**
 * Shell de aplicação: `StSidebar` em modo `container` (fica dentro do
 * contêiner, não da viewport) ao lado de uma página com `StPageLayout`.
 * Clicar em um item do menu filtra a página pelo módulo correspondente.
 */
export function AppShellDashboard({
  defaultOpen = true,
  className,
  theme = "light",
  labelSuffix,
  ...frame
}: AppShellDashboardProps) {
  const [activeUrl, setActiveUrl] = useState("/comercial/painel");
  const [modulos, setModulos] = useState<string[]>([]);
  const [tipo, setTipo] = useState<string | null>(null);
  const [busca, setBusca] = useState("");

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return ATIVIDADES.filter(
      (a) =>
        (modulos.length === 0 || modulos.includes(NOME_MODULO[a.modulo] ?? "")) &&
        (!tipo || a.tipo === tipo) &&
        (!termo || `${a.id} ${a.usuario}`.toLowerCase().includes(termo)),
    );
  }, [modulos, tipo, busca]);

  const total = filtradas.reduce((s, a) => s + a.valor, 0);
  const porModulo = MODULOS.map((m) => ({ nome: m.titulo, total: filtradas.filter((a) => a.modulo === m.id).length }));

  const navegar = (item: StNavItem) => {
    if (!item.url) return;
    setActiveUrl(item.url);
    const modulo = MODULOS.find((m) => item.url?.startsWith(`/${m.id}/`));
    if (modulo) setModulos([modulo.titulo]);
  };

  return (
    <div className={cn(theme === "dark" && "dark", "h-[860px] min-h-0", className)}>
      <SidebarProvider
        layout="container"
        defaultOpen={defaultOpen}
        keyboardShortcut={false}
        cookieName=""
        className="h-full min-h-0 bg-background text-foreground"
      >
        <StSidebar
          data={NAV_DATA_ERP}
          activeUrl={activeUrl}
          onItemClick={navegar}
          searchShortcut={false}
          homeItem={false}
          navLabel={`Menu principal${labelSuffix ? ` (${labelSuffix})` : ""}`}
          slotProps={{ root: { layout: "container" } }}
        />
        <SidebarInset as="div" className="min-w-0">
          <DashboardFrame
            {...frame}
            theme="light"
            className="h-full"
            labelSuffix={labelSuffix}
            title="Visão geral do ERP"
            description="Atividades recentes por módulo. Use o menu para filtrar pelo módulo."
            metadata={`Página atual: ${activeUrl}`}
            icon={<LayoutDashboard />}
            actions={<SidebarTrigger />}
            filters={
              <>
                <FloatingLabelMultiSelect
                  label="Módulos"
                  options={MODULOS.map((m) => m.titulo)}
                  value={modulos}
                  onChange={(v) => setModulos(v as string[])}
                  showSelectAllButtons
                />
                <FloatingLabelAutocomplete
                  label="Tipo de atividade"
                  options={TIPOS_ATIVIDADE}
                  value={tipo}
                  onChange={(v) => setTipo(v ? String(v) : null)}
                  clearable
                />
                <FloatingLabelInput label="Buscar registro ou usuário" value={busca} onChange={(e) => setBusca(e.target.value)} uppercase={false} />
              </>
            }
            onResetFilters={() => {
              setModulos([]);
              setTipo(null);
              setBusca("");
            }}
            activeFilters={contarFiltrosAtivos([modulos, tipo, busca], [[], null, ""])}
            status={`${formatarNumero(filtradas.length)} atividades exibidas.`}
          >
            <section aria-label="Indicadores do ERP" className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
              <StIndicatorCard title="Atividades" value={formatarNumero(filtradas.length)} meta="Em novembro" iconSrc={<Activity aria-hidden="true" />} />
              <StIndicatorCard
                title="Valor movimentado"
                value={formatarMoeda(total)}
                meta="Soma das atividades filtradas"
                iconSrc={<Wallet aria-hidden="true" />}
                accent="bg-emerald-500/10 text-emerald-600"
                leftBorderColor="border-l-emerald-500"
              />
            </section>
            <ChartPanel title="Atividades por módulo" summary={porModulo.map((m) => `${m.nome}: ${m.total}`).join("; ")}>
              <StBarChart
                style={{ height: 240 }}
                theme={theme}
                data={{ labels: porModulo.map((m) => m.nome), series: [{ name: "Atividades", data: porModulo.map((m) => m.total) }] }}
              />
            </ChartPanel>
            <Panel title="Atividades recentes">
              <StTable
                data={filtradas}
                columns={COLUNAS}
                getRowId={(a) => a.id}
                manualSorting={false}
                manualFiltering={false}
                showFilters={false}
                pageSize={6}
                caption="Atividades recentes"
                emptyMessage="Nenhuma atividade para os filtros selecionados."
              />
            </Panel>
          </DashboardFrame>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
