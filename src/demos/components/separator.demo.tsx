import { Separator } from "@/components/ui/separator";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "separator",
  title: "Separator",
  category: "UI",
  description: "Linha divisória horizontal ou vertical, semântica ou apenas decorativa.",
  components: ["Separator"],
  keywords: ["divisor", "linha", "hr", "divider"],
  sections: [
    {
      id: "horizontal",
      title: "Horizontal",
      props: ['orientation="horizontal"'],
      render: () => (
        <div className="max-w-sm">
          <h4 className="text-sm font-medium">stUi</h4>
          <p className="text-sm text-muted-foreground">Biblioteca de componentes.</p>
          <Separator className="my-4" />
          <p className="text-sm">Documentação e exemplos.</p>
        </div>
      ),
    },
    {
      id: "vertical",
      title: "Vertical",
      props: ['orientation="vertical"'],
      render: () => (
        <div className="flex h-5 items-center gap-4 text-sm">
          <span>Pedidos</span>
          <Separator orientation="vertical" />
          <span>Clientes</span>
          <Separator orientation="vertical" />
          <span>Relatórios</span>
        </div>
      ),
    },
    {
      id: "decorativo",
      title: "Decorativo",
      description: "Com `decorative`, o separador some da árvore de acessibilidade (`role=\"none\"`).",
      props: ["decorative"],
      render: () => (
        <div className="max-w-sm text-sm">
          <p>Resumo</p>
          <Separator decorative className="my-3" />
          <p>Detalhes</p>
        </div>
      ),
    },
    {
      id: "estilo",
      title: "Estilização",
      props: ["className"],
      render: () => (
        <div className="max-w-sm space-y-4">
          <Separator className="bg-primary" />
          <Separator className="h-0.5 bg-destructive/60" />
          <Separator className="bg-linear-to-r from-primary to-transparent" />
        </div>
      ),
    },
  ],
});
