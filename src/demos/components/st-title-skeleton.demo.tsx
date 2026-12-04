import { StTitleSkeleton } from "@/components/st-title-skeleton";
import { DemoItem } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "st-title-skeleton",
  title: "StTitleSkeleton",
  category: "Loaders",
  description: "Placeholder do `StTitle` que evita deslocamento de layout durante o carregamento.",
  components: ["StTitleSkeleton"],
  keywords: ["skeleton", "título", "placeholder", "carregando"],
  sections: [
    {
      id: "padrao",
      title: "Padrão",
      props: [],
      render: () => <StTitleSkeleton />,
    },
    {
      id: "partes",
      title: "Partes visíveis",
      props: ["showIcon={false}", "showDescription={false}", "showMetadata={false}"],
      render: () => (
        <div className="space-y-4">
          <DemoItem label="sem ícone"><StTitleSkeleton showIcon={false} /></DemoItem>
          <DemoItem label="só título"><StTitleSkeleton showIcon={false} showDescription={false} showMetadata={false} /></DemoItem>
        </div>
      ),
    },
    {
      id: "acoes",
      title: "Com ações",
      props: ["showActions", "actionsCount={3}"],
      render: () => <StTitleSkeleton showActions actionsCount={3} />,
    },
    {
      id: "estatico",
      title: "Estático",
      props: ["static"],
      render: () => <StTitleSkeleton static showActions />,
    },
    {
      id: "rotulo",
      title: "Rótulo acessível",
      props: ['ariaLabel="Carregando cabeçalho do pedido..."'],
      render: () => <StTitleSkeleton ariaLabel="Carregando cabeçalho do pedido..." />,
    },
    {
      id: "decorativo",
      title: "Decorativo",
      description: "Quando um contêiner pai já anuncia o carregamento.",
      props: ["decorative"],
      render: () => (
        <div role="status" aria-label="Carregando pedido...">
          <StTitleSkeleton decorative />
        </div>
      ),
    },
  ],
});
