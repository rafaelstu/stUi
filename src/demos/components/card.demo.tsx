import { MoreHorizontalIcon, TrendingUpIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBRL, PEDIDOS } from "../_shared/data/ui-loaders-layouts";
import { DemoGrid, DemoItem, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

function CardComAcoes() {
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-sm flex-col gap-3">
      <Card>
        <CardHeader>
          <CardTitle>Plano Empresarial</CardTitle>
          <CardDescription>Renovação automática em 15/12/2026</CardDescription>
          <CardAction>
            <Button variant="ghost" size="icon-sm" aria-label="Mais opções" onClick={() => log("Mais opções")}>
              <MoreHorizontalIcon aria-hidden />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">{formatBRL(499)}<span className="text-sm font-normal text-muted-foreground">/mês</span></p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button variant="outline" onClick={() => log("Cancelar plano")}>
            Cancelar
          </Button>
          <Button className="ml-auto" onClick={() => log("Fazer upgrade")}>
            Fazer upgrade
          </Button>
        </CardFooter>
      </Card>
      {view}
    </div>
  );
}

export default defineDemo({
  id: "card",
  title: "Card",
  category: "UI",
  description: "Contêiner com cabeçalho, ação, conteúdo e rodapé; tamanhos `default` e `sm`.",
  components: ["StCardRoot", "StCardHeader", "StCardTitle", "StCardDescription", "StCardAction", "StCardContent", "StCardFooter"],
  keywords: ["cartão", "painel", "box", "container", "bloco"],
  sections: [
    {
      id: "basico",
      title: "Estrutura completa",
      props: ["CardHeader", "CardTitle", "CardDescription", "CardContent", "CardFooter"],
      render: () => (
        <Card className="max-w-sm">
          <CardHeader>
            <CardTitle>Resumo de novembro</CardTitle>
            <CardDescription>Pedidos faturados até hoje</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{formatBRL(PEDIDOS.reduce((t, p) => t + p.valor, 0))}</p>
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">Atualizado às 14:32</CardFooter>
        </Card>
      ),
    },
    {
      id: "tamanhos",
      title: "Tamanhos",
      props: ['size="default"', 'size="sm"'],
      render: () => (
        <DemoGrid cols={2}>
          {(["default", "sm"] as const).map((size) => (
            <DemoItem key={size} label={`size="${size}"`}>
              <Card size={size}>
                <CardHeader>
                  <CardTitle>Clientes ativos</CardTitle>
                  <CardDescription>Últimos 30 dias</CardDescription>
                </CardHeader>
                <CardContent>1.284</CardContent>
              </Card>
            </DemoItem>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "acao",
      title: "Com ação no cabeçalho",
      description: "`CardAction` posiciona botões no canto superior direito. Botões só-ícone precisam de `aria-label`.",
      props: ["CardAction", "onClick"],
      render: () => <CardComAcoes />,
    },
    {
      id: "metricas",
      title: "Grade de métricas",
      props: ["className"],
      render: () => (
        <DemoGrid cols={3}>
          {[
            { titulo: "Faturamento", valor: formatBRL(128_450.9), delta: "+12,4%" },
            { titulo: "Ticket médio", valor: formatBRL(312.4), delta: "+3,1%" },
            { titulo: "Novos clientes", valor: "86", delta: "+8" },
          ].map((m) => (
            <Card key={m.titulo} size="sm">
              <CardHeader>
                <CardDescription>{m.titulo}</CardDescription>
                <CardTitle className="text-2xl">{m.valor}</CardTitle>
                <CardAction>
                  <Badge variant="secondary">
                    <TrendingUpIcon data-icon="inline-start" aria-hidden />
                    {m.delta}
                  </Badge>
                </CardAction>
              </CardHeader>
            </Card>
          ))}
        </DemoGrid>
      ),
    },
    {
      id: "imagem",
      title: "Com imagem de capa",
      description: "Uma `<img>` como primeiro filho encosta no topo e herda o arredondamento.",
      props: ["<img> first-child"],
      render: () => (
        <Card className="max-w-xs">
          <img
            alt="Gráfico ilustrativo de crescimento"
            className="h-32 w-full object-cover"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(
              '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 128"><rect width="320" height="128" fill="#0f4c5c"/><polyline points="0,110 60,90 120,96 180,60 240,70 320,20" fill="none" stroke="#37a7c6" stroke-width="6"/></svg>',
            )}`}
          />
          <CardHeader>
            <CardTitle>Relatório trimestral</CardTitle>
            <CardDescription>Crescimento de 18% em relação ao trimestre anterior.</CardDescription>
          </CardHeader>
        </Card>
      ),
    },
    {
      id: "lista",
      title: "Conteúdo em lista",
      props: ["CardContent", "className"],
      render: () => (
        <Card className="max-w-md">
          <CardHeader className="border-b">
            <CardTitle>Últimos pedidos</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {PEDIDOS.slice(0, 4).map((p) => (
                <li key={p.numero} className="flex items-center justify-between py-2">
                  <span>
                    <span className="font-medium">{p.cliente}</span>
                    <span className="block text-xs text-muted-foreground">{p.numero}</span>
                  </span>
                  <span className="tabular-nums">{formatBRL(p.valor)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ),
    },
  ],
});
