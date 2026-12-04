import { useState } from "react";
import { AlertCircleIcon, ArrowUpRightIcon, CheckIcon, ClockIcon, XIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { badgeVariants } from "@/components/ui/badge-variants";
import { DemoItem, DemoRow, DemoValue } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const VARIANTS = ["default", "secondary", "destructive", "outline", "ghost", "link"] as const;

const STATUS = [
  { label: "Pago", variant: "default", icon: CheckIcon },
  { label: "Pendente", variant: "secondary", icon: ClockIcon },
  { label: "Cancelado", variant: "destructive", icon: XIcon },
  { label: "Em análise", variant: "outline", icon: AlertCircleIcon },
] as const;

function FiltrosRemoviveis() {
  const [filtros, setFiltros] = useState(["São Paulo", "Novembro/2026", "Pagos", "Acima de R$ 500"]);
  return (
    <div className="flex flex-col gap-3">
      <DemoRow className="gap-2">
        {filtros.map((f) => (
          <Badge key={f} variant="secondary" className="pr-0.5">
            {f}
            <button
              type="button"
              aria-label={`Remover filtro ${f}`}
              onClick={() => setFiltros((prev) => prev.filter((x) => x !== f))}
              className="inline-flex size-4 items-center justify-center rounded-full hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <XIcon aria-hidden className="size-3" />
            </button>
          </Badge>
        ))}
        {filtros.length === 0 ? (
          <span className="text-sm text-muted-foreground">Nenhum filtro ativo.</span>
        ) : null}
      </DemoRow>
      <DemoValue label="Filtros ativos" value={filtros} />
    </div>
  );
}

export default defineDemo({
  id: "badge",
  title: "Badge",
  category: "UI",
  description: "Etiqueta compacta para status, contagens e categorias, com variantes e `render` polimórfico.",
  components: ["StBadge", "stBadgeVariants"],
  keywords: ["etiqueta", "tag", "chip", "status", "rótulo", "pill"],
  sections: [
    {
      id: "variantes",
      title: "Variantes",
      props: VARIANTS.map((v) => `variant="${v}"`),
      render: () => (
        <DemoRow>
          {VARIANTS.map((v) => (
            <Badge key={v} variant={v}>
              {v}
            </Badge>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "status",
      title: "Status com ícone",
      description: "Não dependa só da cor: o texto do status sempre aparece. Ícones são decorativos.",
      props: ['data-icon="inline-start"', "variant"],
      render: () => (
        <DemoRow>
          {STATUS.map(({ label, variant, icon: Icon }) => (
            <Badge key={label} variant={variant}>
              <Icon data-icon="inline-start" aria-hidden />
              {label}
            </Badge>
          ))}
        </DemoRow>
      ),
    },
    {
      id: "contagem",
      title: "Contadores",
      description: "Ao lado de um rótulo, complemente o número com texto `sr-only` para leitores de tela.",
      props: ["children"],
      render: () => (
        <DemoRow className="gap-6">
          <span className="inline-flex items-center gap-2 text-sm">
            Caixa de entrada
            <Badge>
              12<span className="sr-only"> mensagens não lidas</span>
            </Badge>
          </span>
          <span className="inline-flex items-center gap-2 text-sm">
            Tarefas atrasadas
            <Badge variant="destructive">
              3<span className="sr-only"> tarefas atrasadas</span>
            </Badge>
          </span>
          <span className="inline-flex items-center gap-2 text-sm">
            Rascunhos
            <Badge variant="outline">99+</Badge>
          </span>
        </DemoRow>
      ),
    },
    {
      id: "como-link",
      title: "Como link (render)",
      description: "`render={<a />}` troca o elemento: o hover de link é aplicado pelas variantes.",
      props: ["render"],
      render: () => (
        <DemoRow>
          <Badge render={<a href="#/badge/como-link" />}>
            Ver pedidos <ArrowUpRightIcon data-icon="inline-end" aria-hidden />
          </Badge>
          <Badge variant="outline" render={<a href="#/badge/como-link" />}>
            Categoria: Bebidas
          </Badge>
          <Badge variant="link" render={<a href="#/badge/como-link" />}>
            Abrir relatório
          </Badge>
        </DemoRow>
      ),
      code: `<Badge render={<a href="/pedidos" />}>Ver pedidos</Badge>`,
    },
    {
      id: "invalido",
      title: "Estado inválido",
      props: ["aria-invalid"],
      render: () => (
        <DemoRow>
          <Badge variant="outline" aria-invalid>
            CPF inválido
          </Badge>
        </DemoRow>
      ),
    },
    {
      id: "removiveis",
      title: "Filtros removíveis",
      description: "Cada badge contém um botão com rótulo próprio (\"Remover filtro …\").",
      props: ["children"],
      render: () => <FiltrosRemoviveis />,
    },
    {
      id: "variants-helper",
      title: "Helper badgeVariants",
      description: "Aplique o visual de badge a outro elemento com `badgeVariants({ variant })`.",
      props: ["badgeVariants()"],
      render: () => (
        <DemoRow>
          <DemoItem label="<span>">
            <span className={badgeVariants({ variant: "secondary" })}>Novo</span>
          </DemoItem>
          <DemoItem label="<time>">
            <time dateTime="2026-11-28" className={badgeVariants({ variant: "outline" })}>
              28/11/2026
            </time>
          </DemoItem>
        </DemoRow>
      ),
    },
  ],
});
