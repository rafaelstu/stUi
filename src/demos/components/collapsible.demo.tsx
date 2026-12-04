import { useState } from "react";
import { ChevronDownIcon, ChevronsUpDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formatBRL, PEDIDOS } from "../_shared/data/ui-loaders-layouts";
import { DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";

const FAQ = [
  { q: "Como emito a segunda via do boleto?", a: "Acesse Financeiro › Faturas, escolha a fatura e clique em “Baixar boleto”." },
  { q: "Qual o prazo de entrega?", a: "Capitais: até 3 dias úteis. Demais cidades: até 7 dias úteis." },
  { q: "Posso cancelar um pedido já pago?", a: "Sim, em até 7 dias corridos após o recebimento, conforme o Código de Defesa do Consumidor." },
];

function Controlado() {
  const [open, setOpen] = useState(false);
  const { log, view } = useDemoLog();
  return (
    <div className="flex max-w-md flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>Abrir</Button>
        <Button variant="outline" size="sm" onClick={() => setOpen(false)}>Fechar</Button>
      </div>
      <Collapsible
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          log(`onOpenChange(${next})`);
        }}
        className="rounded-lg border"
      >
        <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between" />}>
          Detalhes da entrega
          <ChevronDownIcon aria-hidden className="transition-transform in-aria-expanded:rotate-180 motion-reduce:transition-none" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-3 pb-3 text-sm text-muted-foreground">
          Transportadora Rápido Sul · Código de rastreio BR123456789 · Previsão: 02/12/2026.
        </CollapsibleContent>
      </Collapsible>
      <DemoValue label="open" value={open} />
      {view}
    </div>
  );
}

export default defineDemo({
  id: "collapsible",
  title: "Collapsible",
  category: "UI",
  description: "Painel que expande/recolhe conteúdo. O gatilho recebe `aria-expanded` e `aria-controls` automaticamente.",
  components: ["StCollapsible", "StCollapsibleTrigger", "StCollapsibleContent"],
  keywords: ["expandir", "recolher", "acordeão", "sanfona", "disclosure", "mostrar mais"],
  sections: [
    {
      id: "basico",
      title: "Básico",
      props: ["CollapsibleTrigger", "CollapsibleContent"],
      render: () => (
        <Collapsible className="max-w-md rounded-lg border p-2">
          <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between" />}>
            Filtros avançados
            <ChevronsUpDownIcon aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 pt-2 text-sm">
            <ul className="list-disc space-y-1 pl-5">
              <li>Período: últimos 90 dias</li>
              <li>Região: Sudeste</li>
              <li>Status: todos</li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
      ),
    },
    {
      id: "aberto-por-padrao",
      title: "Aberto por padrão",
      props: ["defaultOpen"],
      render: () => (
        <Collapsible defaultOpen className="max-w-md rounded-lg border p-2">
          <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between" />}>
            Observações do pedido
            <ChevronDownIcon aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 pt-2 text-sm text-muted-foreground">
            Entregar na portaria, das 8h às 17h. Falar com Sr. Antônio.
          </CollapsibleContent>
        </Collapsible>
      ),
    },
    {
      id: "controlado",
      title: "Controlado",
      props: ["open", "onOpenChange"],
      render: () => <Controlado />,
      code: `const [open, setOpen] = useState(false);
<Collapsible open={open} onOpenChange={setOpen}>…</Collapsible>`,
    },
    {
      id: "desabilitado",
      title: "Desabilitado",
      props: ["disabled"],
      render: () => (
        <Collapsible disabled className="max-w-md rounded-lg border p-2">
          <CollapsibleTrigger render={<Button variant="ghost" className="w-full justify-between" />}>
            Histórico (disponível após a aprovação)
            <ChevronDownIcon aria-hidden />
          </CollapsibleTrigger>
          <CollapsibleContent>Conteúdo bloqueado.</CollapsibleContent>
        </Collapsible>
      ),
    },
    {
      id: "mostrar-mais",
      title: "Mostrar mais itens",
      description: "Os primeiros itens ficam sempre visíveis; o restante entra no painel.",
      props: ["CollapsibleContent"],
      render: () => (
        <Collapsible className="max-w-md">
          <ul className="divide-y rounded-t-lg border">
            {PEDIDOS.slice(0, 2).map((p) => (
              <li key={p.numero} className="flex justify-between p-2 text-sm">
                <span>{p.cliente}</span>
                <span className="tabular-nums">{formatBRL(p.valor)}</span>
              </li>
            ))}
          </ul>
          <CollapsibleContent>
            <ul className="divide-y border-x border-b">
              {PEDIDOS.slice(2).map((p) => (
                <li key={p.numero} className="flex justify-between p-2 text-sm">
                  <span>{p.cliente}</span>
                  <span className="tabular-nums">{formatBRL(p.valor)}</span>
                </li>
              ))}
            </ul>
          </CollapsibleContent>
          <CollapsibleTrigger render={<Button variant="link" size="sm" />}>
            Ver todos os {PEDIDOS.length} pedidos
          </CollapsibleTrigger>
        </Collapsible>
      ),
    },
    {
      id: "faq",
      title: "Perguntas frequentes",
      description: "Vários collapsibles independentes, cada um com um heading envolvendo o gatilho.",
      props: ["Collapsible"],
      render: () => (
        <div className="max-w-lg divide-y rounded-lg border">
          {FAQ.map((item) => (
            <Collapsible key={item.q}>
              <h3>
                <CollapsibleTrigger render={<Button variant="ghost" className="h-auto w-full justify-between rounded-none p-3 text-left whitespace-normal" />}>
                  {item.q}
                  <ChevronDownIcon aria-hidden />
                </CollapsibleTrigger>
              </h3>
              <CollapsibleContent className="px-3 pb-3 text-sm text-muted-foreground">{item.a}</CollapsibleContent>
            </Collapsible>
          ))}
        </div>
      ),
    },
  ],
});
