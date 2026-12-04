import { useState } from "react";
import { StPageLayout } from "@/layouts/st-page-layout";
import { StPageSkeleton } from "@/layouts/st-page-skeleton";
import { StTitle } from "@/components/st-title";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { defineDemo } from "../_shared/types";

function Moldura({ children }: { children: React.ReactNode }) {
  return <div className="h-96 overflow-hidden rounded-lg border">{children}</div>;
}

function AlternarCarregamento() {
  const [carregando, setCarregando] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <Button variant="outline" className="w-fit" aria-pressed={carregando} onClick={() => setCarregando((v) => !v)}>
        {carregando ? "Mostrar página real" : "Voltar ao skeleton"}
      </Button>
      <Moldura>
        {carregando ? (
          <StPageSkeleton showFooter />
        ) : (
          <StPageLayout header={<div className="border-b bg-card p-3"><StTitle title="Pedidos" description="Página carregada" /></div>}>
            <p className="p-4 text-sm">Conteúdo real da página.</p>
          </StPageLayout>
        )}
      </Moldura>
    </div>
  );
}

export default defineDemo({
  id: "st-page-skeleton",
  title: "StPageSkeleton",
  category: "Loaders",
  description: "Skeleton de página inteira: título, métricas, gráficos, lista e rodapé, ligáveis por props.",
  components: ["StPageSkeleton"],
  keywords: ["skeleton", "página", "carregando", "placeholder", "layout shift"],
  sections: [
    {
      id: "padrao",
      title: "Padrão",
      props: [],
      layout: "full",
      render: () => <Moldura><StPageSkeleton /></Moldura>,
    },
    {
      id: "blocos",
      title: "Quantidade de blocos",
      props: ["metricsCount={4}", "chartCount={2}", "listRows={0}"],
      layout: "full",
      render: () => <Moldura><StPageSkeleton metricsCount={4} chartCount={2} listRows={0} /></Moldura>,
    },
    {
      id: "rodape",
      title: "Com rodapé",
      props: ["showFooter", "footerPinned"],
      layout: "full",
      render: () => <Moldura><StPageSkeleton showFooter /></Moldura>,
    },
    {
      id: "sem-titulo",
      title: "Sem título e estático",
      props: ["showTitle={false}", "static"],
      layout: "full",
      render: () => <Moldura><StPageSkeleton showTitle={false} static /></Moldura>,
    },
    {
      id: "titulo-grafico",
      title: "Props repassadas",
      props: ["titleProps", "chartProps"],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageSkeleton titleProps={{ showActions: true, showIcon: false }} chartProps={{ orientation: "horizontal", bars: 5 }} />
        </Moldura>
      ),
    },
    {
      id: "sem-layout",
      title: "Sem StPageLayout",
      props: ["usePageLayout={false}"],
      render: () => <StPageSkeleton usePageLayout={false} metricsCount={2} listRows={2} />,
    },
    {
      id: "customizado",
      title: "Conteúdo customizado",
      props: ["children", 'ariaLabel="Carregando relatório..."'],
      layout: "full",
      render: () => (
        <Moldura>
          <StPageSkeleton ariaLabel="Carregando relatório...">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-8 w-1/2" />
          </StPageSkeleton>
        </Moldura>
      ),
    },
    {
      id: "alternar",
      title: "Alternando skeleton e conteúdo",
      props: ["role=\"status\"", "aria-busy"],
      render: () => <AlternarCarregamento />,
    },
  ],
});
