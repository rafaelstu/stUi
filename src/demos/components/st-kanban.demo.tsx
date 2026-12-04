import { useState } from "react";
import { Bug, CalendarClock, Inbox, Sparkles } from "lucide-react";
import {
  StKanban,
  type StKanbanColumn,
  type StKanbanItem,
} from "@/components/st-kanban";
import { Button } from "@/components/ui/button";
import { DemoValue, useDemoLog } from "../_shared/demo-kit";
import { defineDemo } from "../_shared/types";
import {
  KANBAN_CARDS,
  KANBAN_CARDS_COMPLETOS,
  KANBAN_COLUNAS,
  KANBAN_COLUNAS_SEM_BACKLOG,
  KANBAN_FUNIL_CARDS,
  KANBAN_FUNIL_COLUNAS,
  KANBAN_PESSOAS,
} from "../_shared/data/kanban-calendario";

const titleOf = (column: StKanbanColumn) =>
  typeof column.title === "string" ? column.title : String(column.id);

/** Quadro controlado: aplica `info.items`/`info.columns` nos callbacks. */
function useBoard(initialColumns: StKanbanColumn[], initialItems: StKanbanItem[]) {
  const [columns, setColumns] = useState(initialColumns);
  const [items, setItems] = useState(initialItems);
  return { columns, setColumns, items, setItems };
}

function BasicoDemo() {
  const { columns, items, setItems } = useBoard(KANBAN_COLUNAS, KANBAN_CARDS);
  return (
    <StKanban
      columns={columns}
      items={items}
      onCardMove={(_card, info) => setItems(info.items)}
    />
  );
}

function ResponsaveisDemo() {
  const { columns, items, setItems } = useBoard(
    KANBAN_COLUNAS_SEM_BACKLOG,
    KANBAN_CARDS_COMPLETOS,
  );
  return (
    <StKanban
      columns={columns}
      items={items}
      onCardMove={(_card, info) => setItems(info.items)}
    />
  );
}

const CARDS_COM_ETIQUETAS: StKanbanItem[] = [
  {
    id: "t1",
    columnId: "fazer",
    title: "Erro ao salvar endereço com CEP inválido",
    icon: <Bug aria-hidden />,
    label: "Bug",
    color: "var(--color-destructive)",
    tags: [
      { label: "Checkout", color: "var(--color-chart-1)" },
      { label: "Urgente", color: "var(--color-destructive)" },
    ],
    assignee: KANBAN_PESSOAS.bruno,
  },
  {
    id: "t2",
    columnId: "fazer",
    title: "Filtro por período no relatório de vendas",
    icon: <Sparkles aria-hidden />,
    label: "Melhoria",
    tags: [{ label: "Relatórios" }, { label: "Front-end" }],
    assignee: KANBAN_PESSOAS.carla,
  },
  {
    id: "t3",
    columnId: "andamento",
    title: "Notificar cliente quando o pedido sair para entrega",
    icon: <Sparkles aria-hidden />,
    label: "Melhoria",
    tags: [
      { label: "Notificações", color: "var(--color-chart-2)" },
      { label: "Back-end" },
    ],
    assignee: KANBAN_PESSOAS.diego,
  },
  {
    id: "t4",
    columnId: "revisao",
    title: "Renovar certificado do domínio",
    icon: <CalendarClock aria-hidden />,
    label: "Infra",
    badge: "10/12",
    tags: [{ label: "Segurança", color: "var(--color-chart-4)" }],
  },
];

function EtiquetasDemo() {
  const { columns, items, setItems } = useBoard(
    KANBAN_COLUNAS_SEM_BACKLOG,
    CARDS_COM_ETIQUETAS,
  );
  return (
    <StKanban
      columns={columns}
      items={items}
      onCardMove={(_card, info) => setItems(info.items)}
    />
  );
}

const COLUNAS_COM_LIMITE: StKanbanColumn[] = [
  { id: "fazer", title: "A fazer", color: "var(--color-chart-1)" },
  { id: "andamento", title: "Em andamento", color: "var(--color-chart-2)", limit: 2 },
  { id: "revisao", title: "Em revisão", color: "var(--color-chart-4)", limit: 1 },
  { id: "concluido", title: "Concluído", color: "var(--color-chart-3)" },
];

function LimitesDemo() {
  const { columns, items, setItems } = useBoard(COLUNAS_COM_LIMITE, KANBAN_CARDS);
  const { log, view } = useDemoLog();
  return (
    <div className="flex flex-col gap-3">
      <StKanban
        columns={columns}
        items={items}
        onCardMove={(card, info) => {
          setItems(info.items);
          const limit = info.toColumn.limit;
          const count = info.items.filter((i) => i.columnId === info.toColumn.id).length;
          if (limit != null && count > limit) {
            log(`"${card.title}" passou do limite de ${titleOf(info.toColumn)} (${count}/${limit})`);
          }
        }}
      />
      {view}
    </div>
  );
}

function ColunasReordenaveisDemo() {
  const { columns, setColumns, items, setItems } = useBoard(
    KANBAN_COLUNAS,
    KANBAN_CARDS,
  );
  return (
    <div className="flex flex-col gap-3">
      <StKanban
        columns={columns}
        items={items}
        onCardMove={(_card, info) => setItems(info.items)}
        onColumnMove={(_column, info) => setColumns(info.columns)}
      />
      <DemoValue label="Ordem das colunas" value={columns.map(titleOf).join(" → ")} />
    </div>
  );
}

function CallbacksDemo() {
  const { columns, setColumns, items, setItems } = useBoard(
    KANBAN_COLUNAS_SEM_BACKLOG,
    KANBAN_CARDS,
  );
  const { log, view } = useDemoLog(8);
  return (
    <div className="flex flex-col gap-3">
      <StKanban
        columns={columns}
        items={items}
        onCardMove={(card, info) => {
          setItems(info.items);
          log(
            `onCardMove: "${card.title}" de ${titleOf(info.fromColumn)} (${info.fromIndex + 1}) para ${titleOf(info.toColumn)} (${info.toIndex + 1})`,
          );
        }}
        onColumnMove={(column, info) => {
          setColumns(info.columns);
          log(`onColumnMove: ${titleOf(column)} de ${info.fromIndex + 1} para ${info.toIndex + 1}`);
        }}
        onCardClick={(card) => log(`onCardClick: "${card.title}"`)}
        onCardDoubleClick={(card, _column, event) =>
          log(`onCardDoubleClick (${event.type === "keydown" ? "Enter" : "duplo clique"}): "${card.title}"`)
        }
        onColumnClick={(column, cards) =>
          log(`onColumnClick: ${titleOf(column)} com ${cards.length} cards`)
        }
      />
      {view}
    </div>
  );
}

function VazioDemo() {
  const { columns, items, setItems } = useBoard(KANBAN_COLUNAS_SEM_BACKLOG, []);
  return (
    <div className="flex flex-col gap-3">
      <StKanban
        columns={columns}
        items={items}
        emptyContent={
          <span className="flex flex-col items-center gap-1">
            <Inbox className="size-4" aria-hidden />
            Nenhum card nesta coluna
          </span>
        }
        onCardMove={(_card, info) => setItems(info.items)}
      />
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() =>
          setItems((prev) => [
            ...prev,
            {
              id: `novo-${prev.length + 1}`,
              columnId: "fazer",
              title: `Nova tarefa ${prev.length + 1}`,
            },
          ])
        }
      >
        Adicionar card em "A fazer"
      </Button>
    </div>
  );
}

function MuitasColunasDemo() {
  const { columns, setColumns, items, setItems } = useBoard(
    KANBAN_FUNIL_COLUNAS,
    KANBAN_FUNIL_CARDS,
  );
  return (
    <StKanban
      aria-label="Funil de vendas"
      columns={columns}
      items={items}
      className="auto-cols-[15rem]"
      listClassName="max-h-80"
      onCardMove={(_card, info) => setItems(info.items)}
      onColumnMove={(_column, info) => setColumns(info.columns)}
    />
  );
}

function LoadingDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        className="w-fit"
        onClick={() => setLoading((value) => !value)}
      >
        {loading ? "Mostrar cards" : "Simular carregamento"}
      </Button>
      <StKanban
        columns={KANBAN_COLUNAS_SEM_BACKLOG}
        items={KANBAN_CARDS}
        loading={loading}
      />
    </div>
  );
}

function RenderCardDemo() {
  const { columns, items, setItems } = useBoard(
    KANBAN_COLUNAS_SEM_BACKLOG,
    KANBAN_CARDS_COMPLETOS,
  );
  return (
    <StKanban
      columns={columns}
      items={items}
      cardClassName="border-l-0"
      renderCard={(card, column) => (
        <div className="flex flex-col gap-1">
          <span className="text-[11px] text-muted-foreground">{titleOf(column)}</span>
          <span className="font-medium">{card.title}</span>
          {card.assignee ? (
            <span className="text-xs text-muted-foreground">{card.assignee.name}</span>
          ) : null}
        </div>
      )}
      getCardLabel={(card, column) =>
        `${card.title}, na coluna ${titleOf(column)}${card.assignee ? `, com ${card.assignee.name}` : ""}`
      }
      onCardMove={(_card, info) => setItems(info.items)}
    />
  );
}

export default defineDemo({
  id: "st-kanban",
  title: "StKanban",
  category: "Dados",
  description:
    "Quadro kanban com arrasto de cards e colunas (mouse, toque e teclado), anúncios em pt-BR para leitores de tela, contadores e limites por coluna.",
  components: ["StKanban"],
  keywords: ["kanban", "quadro", "board", "arrastar", "drag and drop", "dnd-kit", "tarefas", "colunas"],
  sections: [
    {
      id: "basico",
      title: "Quadro básico",
      description:
        "Arraste com o mouse ou pelo teclado: foque um card, pressione Espaço, mova com as setas e solte com Espaço (Esc cancela).",
      props: ["columns", "items", "onCardMove"],
      keywords: ["teclado", "acessível"],
      render: () => <BasicoDemo />,
      code: `const [items, setItems] = useState(cards);
<StKanban columns={colunas} items={items} onCardMove={(_card, info) => setItems(info.items)} />`,
    },
    {
      id: "responsaveis",
      title: "Responsáveis e avatares",
      description: "Cards com responsável (iniciais ou foto), rótulo, selo de data, código e destaque.",
      props: ["item.assignee", "item.label", "item.badge", "item.code", "item.dotColor", "item.highlight", "item.color"],
      keywords: ["assignee", "avatar", "pessoa"],
      render: () => <ResponsaveisDemo />,
    },
    {
      id: "etiquetas",
      title: "Etiquetas",
      description: "Etiquetas com texto (a cor é complementar) e ícone no rótulo.",
      props: ["item.tags", "item.icon", "item.label"],
      keywords: ["tags", "labels", "categorias"],
      render: () => <EtiquetasDemo />,
    },
    {
      id: "limites-wip",
      title: "Limites (WIP)",
      description:
        "Com `limit`, o contador vira \"cards/limite\" e mostra um ícone de alerta quando o limite é ultrapassado. O arrasto não é bloqueado.",
      props: ["column.limit"],
      keywords: ["wip", "limite", "capacidade"],
      render: () => <LimitesDemo />,
    },
    {
      id: "colunas-reordenaveis",
      title: "Colunas reordenáveis",
      description: "Com `onColumnMove`, cada coluna ganha uma alça (aparece ao passar o mouse ou focar).",
      props: ["onColumnMove"],
      keywords: ["reordenar", "ordem"],
      render: () => <ColunasReordenaveisDemo />,
    },
    {
      id: "callbacks",
      title: "Callbacks de movimento e clique",
      description: "Todos os eventos registrados no log. Enter no card chama `onCardDoubleClick`.",
      props: ["onCardMove", "onColumnMove", "onCardClick", "onCardDoubleClick", "onColumnClick"],
      keywords: ["eventos", "log"],
      render: () => <CallbacksDemo />,
    },
    {
      id: "vazio",
      title: "Quadro vazio",
      props: ["emptyContent"],
      keywords: ["empty", "sem cards"],
      render: () => <VazioDemo />,
    },
    {
      id: "muitas-colunas",
      title: "Muitas colunas (rolagem horizontal)",
      description: "Funil de vendas com 9 colunas de largura fixa e lista com altura máxima.",
      props: ["className", "listClassName", "aria-label"],
      keywords: ["scroll", "rolagem", "funil", "crm"],
      render: () => <MuitasColunasDemo />,
    },
    {
      id: "loading",
      title: "Carregando",
      description: "Esqueletos no lugar dos cards, `aria-busy` no quadro e arrasto desligado.",
      props: ["loading"],
      keywords: ["skeleton", "carregamento"],
      render: () => <LoadingDemo />,
    },
    {
      id: "render-card",
      title: "Card personalizado",
      description: "`renderCard` troca o conteúdo; `getCardLabel` define o nome lido pelo leitor de tela.",
      props: ["renderCard", "getCardLabel", "cardClassName"],
      keywords: ["custom", "personalizar"],
      render: () => <RenderCardDemo />,
    },
    {
      id: "somente-leitura",
      title: "Somente leitura",
      description: "Sem callbacks, nada é arrastável nem clicável.",
      props: ["columns", "items"],
      keywords: ["readonly", "estático"],
      render: () => <StKanban columns={KANBAN_COLUNAS} items={KANBAN_CARDS} />,
    },
  ],
});
