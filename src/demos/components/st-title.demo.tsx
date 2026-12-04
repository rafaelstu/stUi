import { PackageIcon, PlusIcon } from "lucide-react";
import { StTitle } from "@/components/st-title";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "st-title",
  title: "StTitle",
  category: "Layouts",
  description: "Cabeçalho de página com título, descrição, metadados, ícone e ações.",
  components: ["StTitle"],
  keywords: ["cabeçalho", "heading", "título de página", "header", "h1"],
  sections: [
    {
      id: "basico",
      title: "Somente título",
      props: ["title"],
      render: () => <StTitle title="Pedidos" />,
    },
    {
      id: "descricao",
      title: "Com descrição e metadados",
      props: ["title", "description", "metadata"],
      render: () => (
        <StTitle
          title="Pedidos de novembro"
          description="Acompanhe o status de cada pedido e a previsão de entrega."
          metadata="Atualizado em 28/11/2026 às 14:32"
        />
      ),
    },
    {
      id: "icone",
      title: "Com ícone",
      description: "O ícone é decorativo e oculto em telas pequenas.",
      props: ["icon"],
      render: () => (
        <StTitle
          icon={<PackageIcon className="size-8 text-primary" />}
          title="Estoque"
          description="Produtos disponíveis nos centros de distribuição."
        />
      ),
    },
    {
      id: "acoes",
      title: "Com ações",
      props: ["actions"],
      render: () => (
        <StTitle
          title="Clientes"
          description="Base de clientes ativos."
          actions={
            <>
              <Button variant="outline">Exportar</Button>
              <Button>
                <PlusIcon aria-hidden data-icon="inline-start" /> Novo cliente
              </Button>
            </>
          }
        />
      ),
    },
    {
      id: "completo",
      title: "Completo",
      props: ["icon", "title", "description", "metadata", "actions"],
      render: () => (
        <StTitle
          icon={<PackageIcon className="size-8 text-primary" />}
          title="Pedido PED-1042"
          description="Padaria Pão Dourado — São Paulo, SP"
          metadata={<Badge variant="secondary">Pago</Badge>}
          actions={<Button variant="outline">Imprimir</Button>}
        />
      ),
    },
    {
      id: "nivel",
      title: "Nível do heading",
      description: "Use `headingLevel` para manter a hierarquia correta dentro de seções.",
      props: ["headingLevel={2}", "headingLevel={3}", "titleId"],
      render: () => (
        <div className="space-y-4">
          <StTitle headingLevel={2} title="Seção (h2)" titleId="demo-titulo-h2" />
          <StTitle headingLevel={3} title="Subseção (h3)" />
        </div>
      ),
    },
    {
      id: "titulo-longo",
      title: "Título longo",
      props: ["className"],
      render: () => (
        <div className="max-w-md">
          <StTitle
            title="Relatório consolidado de faturamento por região e por canal de venda do quarto trimestre"
            description="O texto quebra linha sem estourar o contêiner."
          />
        </div>
      ),
    },
  ],
});
