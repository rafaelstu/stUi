import { Skeleton } from "@/components/ui/skeleton";
import { DemoGrid, DemoItem } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

export default defineDemo({
  id: "skeleton",
  title: "Skeleton",
  category: "Loaders",
  description: "Bloco placeholder pulsante (desligado com prefers-reduced-motion) para evitar layout shift.",
  components: ["Skeleton"],
  keywords: ["placeholder", "carregando", "shimmer", "esqueleto"],
  sections: [
    {
      id: "basico",
      title: "Formas básicas",
      props: ["className"],
      render: () => (
        <div className="flex items-center gap-4">
          <Skeleton className="size-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-60" />
            <Skeleton className="h-4 w-44" />
          </div>
        </div>
      ),
    },
    {
      id: "card",
      title: "Card de conteúdo",
      props: ["className"],
      render: () => (
        <div className="flex max-w-xs flex-col gap-3" role="status" aria-label="Carregando card">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ),
    },
    {
      id: "lista",
      title: "Lista",
      props: ["className"],
      render: () => (
        <div className="flex max-w-sm flex-col gap-3" role="status" aria-label="Carregando lista">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "sem-animacao",
      title: "Sem animação",
      description: "Use `animate-none` para um placeholder estático.",
      props: ['className="animate-none"'],
      render: () => (
        <DemoGrid cols={2}>
          <DemoItem label="animado"><Skeleton className="h-8 w-full" /></DemoItem>
          <DemoItem label="estático"><Skeleton className="h-8 w-full animate-none" /></DemoItem>
        </DemoGrid>
      ),
    },
    {
      id: "tabela",
      title: "Linhas de tabela",
      props: ["className"],
      render: () => (
        <div className="space-y-2" role="status" aria-label="Carregando tabela">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="grid grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((__, j) => (
                <Skeleton key={j} className="h-5" />
              ))}
            </div>
          ))}
        </div>
      ),
    },
  ],
});
