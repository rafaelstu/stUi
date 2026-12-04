import { SaveIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { DemoRow } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "spinner",
  title: "Spinner",
  category: "Loaders",
  description: "Indicador de carregamento giratório com `role=\"status\"` e rótulo \"Carregando\".",
  components: ["Spinner"],
  keywords: ["carregando", "loading", "progresso", "aguarde"],
  sections: [
    {
      id: "basico",
      title: "Padrão",
      props: [],
      render: () => <Spinner />,
    },
    {
      id: "tamanhos",
      title: "Tamanhos",
      props: ['className="size-6"', 'className="size-10"'],
      render: () => (
        <DemoRow>
          <Spinner className="size-4" />
          <Spinner className="size-6" />
          <Spinner className="size-8" />
          <Spinner className="size-12" />
        </DemoRow>
      ),
    },
    {
      id: "cores",
      title: "Cores",
      props: ['className="text-primary"', 'className="text-destructive"'],
      render: () => (
        <DemoRow>
          <Spinner className="size-6 text-primary" />
          <Spinner className="size-6 text-destructive" />
          <Spinner className="size-6 text-muted-foreground" />
        </DemoRow>
      ),
    },
    {
      id: "rotulo",
      title: "Rótulo acessível",
      props: ['aria-label="Carregando pedidos"'],
      render: () => <Spinner aria-label="Carregando pedidos" className="size-6" />,
    },
    {
      id: "botao",
      title: "Dentro de botões",
      description: "O botão já anuncia o texto; o spinner fica `aria-hidden`.",
      props: ["aria-hidden"],
      render: () => (
        <DemoRow>
          <Button disabled>
            <Spinner aria-hidden data-icon="inline-start" /> Salvando…
          </Button>
          <Button variant="outline">
            <SaveIcon aria-hidden data-icon="inline-start" /> Salvar
          </Button>
        </DemoRow>
      ),
    },
  ],
});
