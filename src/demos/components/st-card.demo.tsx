import { ShoppingCartIcon, UsersIcon } from "lucide-react";
import { StCard } from "@/components/st-card";
import { Spinner } from "@/components/ui/spinner";
import { avatarDataUri, PESSOAS } from "../_shared/data/ui-loaders-layouts";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function CardClicavel() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <StCard
        ariaLabel="Abrir carrinho de compras"
        cursorPointer
        hoverClass="hover:shadow-lg"
        gutter="p-4"
        header="Carrinho"
        content={<span className="text-2xl font-semibold">3 itens</span>}
        footer="Toque para abrir"
        icon={<ShoppingCartIcon className="size-6" aria-hidden />}
        onClick={() => log("Carrinho aberto")}
      />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "st-card",
  title: "StCard",
  category: "UI",
  description: "Card composto com cabeçalho, conteúdo, rodapé, ícone, estado de carregamento e modo clicável.",
  components: ["StCard"],
  keywords: ["cartão", "painel", "indicador", "kpi", "clicável"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["header", "content", "footer", "gutter"],
      render: () => (
        <StCard
          className="max-w-sm"
          gutter="p-4"
          header="Receita do mês"
          content={<span className="text-2xl font-semibold">R$ 128.450,00</span>}
          footer="+8% em relação a outubro"
        />
      ),
    },
    {
      id: "icone-react",
      title: "Ícone ReactNode",
      props: ["icon", "iconClassName"],
      render: () => (
        <StCard
          className="max-w-sm"
          gutter="p-4"
          header="Clientes ativos"
          content={<span className="text-2xl font-semibold">1.284</span>}
          icon={<UsersIcon className="size-8 text-primary" aria-hidden />}
        />
      ),
    },
    {
      id: "icone-imagem",
      title: "Ícone por URL de imagem",
      props: ["icon", "iconAlt"],
      render: () => (
        <StCard
          className="max-w-sm"
          gutter="p-4"
          header={PESSOAS[0].nome}
          content={PESSOAS[0].cargo}
          icon={avatarDataUri(PESSOAS[0])}
          iconAlt={`Foto de ${PESSOAS[0].nome}`}
        />
      ),
    },
    {
      id: "icone-lateral",
      title: "Ícone na lateral",
      props: ["edgeIcon"],
      render: () => (
        <StCard
          className="max-w-sm"
          gutter="p-4"
          edgeIcon
          header="Pedidos pendentes"
          content={<span className="text-2xl font-semibold">23</span>}
          icon={<ShoppingCartIcon className="size-8 text-primary" aria-hidden />}
        />
      ),
    },
    {
      id: "carregando",
      title: "Carregando",
      props: ["loading", "loader"],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="loader padrão">
            <StCard loading gutter="p-4" header="Vendas" content="—" />
          </DemoItem>
          <DemoItem label="loader customizado">
            <StCard loading gutter="p-4" header="Estoque" loader={<Spinner className="size-8 text-primary" aria-label="Carregando estoque" />} />
          </DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "clicavel",
      title: "Clicável (teclado)",
      description: "Com `onClick` o card vira `role=\"button\"`: Tab foca, Enter/Espaço ativam.",
      props: ["onClick", "ariaLabel", "cursorPointer", "hoverClass"],
      render: () => <CardClicavel />,
    },
    {
      id: "desabilitado",
      title: "Clicável desabilitado",
      props: ["onClick", "disabled"],
      render: () => (
        <StCard
          className="max-w-sm"
          gutter="p-4"
          ariaLabel="Relatório avançado (indisponível)"
          disabled
          header="Relatório avançado"
          content="Indisponível no plano atual"
          onClick={() => undefined}
        />
      ),
    },
    {
      id: "estilo",
      title: "Cores, borda e sombra",
      props: ["bgColorClass", "textColorClass", "roundedClass", "shadowClass"],
      render: () => (
        <DemoGrid cols={2}>
          <StCard bgColorClass="bg-primary" textColorClass="text-primary-foreground" roundedClass="rounded-lg" shadowClass="shadow-lg" gutter="p-4" header="Destaque" content="Fundo primário" />
          <StCard bgColorClass="bg-muted" shadowClass="shadow-none" roundedClass="rounded-none" gutter="p-4" header="Discreto" content="Sem sombra e sem cantos" />
        </DemoGrid>
      ),
    },
  ],
});
