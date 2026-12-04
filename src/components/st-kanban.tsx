import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  closestCenter,
  defaultDropAnimationSideEffects,
  DndContext,
  DragOverlay,
  getFirstCollision,
  KeyboardCode,
  KeyboardSensor,
  MeasuringStrategy,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
  type KeyboardCodes,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  defaultAnimateLayoutChanges,
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  type AnimateLayoutChanges,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, TriangleAlert } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";
import {
  buildBoard,
  cardKeyOf,
  columnKeyOf,
  findCard,
  flattenBoard,
  isColumnKey,
  moveCardToColumn,
  moveInArray,
  reorderCard,
  type KanbanBoard,
} from "@/utils/kanbanBoard";

interface StKanbanColumn {
  id: string | number;
  title: ReactNode;
  /** Cor do ponto e da borda superior. Qualquer cor CSS, incluindo `var(--...)`. */
  color?: string;
  /** Conteúdo à direita do cabeçalho, como "últimos 14 dias". */
  description?: ReactNode;
  /**
   * Limite de cards da coluna (WIP). O contador mostra "cards/limite" e a
   * coluna ganha um alerta (ícone + texto) quando o limite é ultrapassado.
   * O limite é só informativo: o arrasto não é bloqueado.
   */
  limit?: number;
}

interface StKanbanTag {
  label: string;
  /** Cor do texto e do fundo da etiqueta. Padrão = cor neutra. */
  color?: string;
}

interface StKanbanAssignee {
  name: string;
  avatarUrl?: string;
  /** Padrão = iniciais das duas primeiras palavras do nome. */
  initials?: string;
}

interface StKanbanItem {
  id: string | number;
  /** `id` da coluna do card. */
  columnId: string | number;
  title: string;
  /** Rótulo em maiúsculas acima do título. */
  label?: ReactNode;
  /** Ícone antes do rótulo. */
  icon?: ReactNode;
  /** Linha abaixo do título. */
  subtitle?: ReactNode;
  /** Selo à direita do rótulo, como "01/12". */
  badge?: ReactNode;
  assignee?: StKanbanAssignee;
  /** Código à direita do rodapé, como "#0968". */
  code?: ReactNode;
  /** Cor do ponto ao lado do código. Sem valor, o ponto não aparece. */
  dotColor?: string;
  /** Cor da borda esquerda. Padrão = primary. */
  color?: string;
  /** Fundo e selo na cor do card. Também conta no contador vermelho da coluna. */
  highlight?: boolean;
  /** Etiquetas exibidas abaixo do título. */
  tags?: StKanbanTag[];
}

interface StKanbanCardMoveInfo<
  TItem extends StKanbanItem = StKanbanItem,
  TColumn extends StKanbanColumn = StKanbanColumn,
> {
  fromColumn: TColumn;
  toColumn: TColumn;
  /** Posição do card na coluna de origem. */
  fromIndex: number;
  /** Posição do card na coluna de destino. */
  toIndex: number;
  /** Lista nova completa. O card movido é uma cópia com o `columnId` novo. */
  items: TItem[];
}

interface StKanbanColumnMoveInfo<
  TColumn extends StKanbanColumn = StKanbanColumn,
> {
  fromIndex: number;
  toIndex: number;
  /** Lista nova completa das colunas. */
  columns: TColumn[];
}

interface StKanbanProps<
  TItem extends StKanbanItem = StKanbanItem,
  TColumn extends StKanbanColumn = StKanbanColumn,
> {
  columns: TColumn[];
  /** Cards de todas as colunas. A ordem na coluna é a ordem deste array. */
  items: TItem[];

  /** Mostra esqueletos no lugar dos cards e desliga o arrasto. */
  loading?: boolean;
  /** Conteúdo da coluna sem cards. */
  emptyContent?: ReactNode;
  className?: string;
  columnClassName?: string;
  /**
   * Classes da lista de cards de cada coluna. A lista tem rolagem vertical
   * própria. A altura máxima padrão é `max-h-[80dvh]`.
   */
  listClassName?: string;
  cardClassName?: string;
  /** Conteúdo de dentro do card. Padrão = layout com os campos do card. */
  renderCard?: (card: TItem, column: TColumn) => ReactNode;
  /**
   * Nome acessível do card (quando ele é focável). Padrão = título, mais
   * responsável, etiquetas e "em destaque".
   */
  getCardLabel?: (card: TItem, column: TColumn) => string;
  /** Nome acessível do quadro. Padrão = "Quadro kanban". */
  "aria-label"?: string;

  onCardClick?: (
    card: TItem,
    column: TColumn,
    event: MouseEvent<HTMLElement>,
  ) => void;
  /** Também é chamado com Enter no card com foco. */
  onCardDoubleClick?: (
    card: TItem,
    column: TColumn,
    event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>,
  ) => void;
  /** Sem este callback, o título da coluna não é clicável. */
  onColumnClick?: (
    column: TColumn,
    cards: TItem[],
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
  /**
   * Chamado quando o usuário solta o card em outra posição. O componente não
   * move o card: atualize `items` (por exemplo, com `info.items`).
   * Sem este callback, o card não pode ser arrastado.
   */
  onCardMove?: (
    card: TItem,
    info: StKanbanCardMoveInfo<TItem, TColumn>,
  ) => void;
  /**
   * Chamado quando o usuário solta a coluna em outra posição. Atualize
   * `columns` (por exemplo, com `info.columns`).
   * Sem este callback, a coluna não pode ser arrastada.
   */
  onColumnMove?: (
    column: TColumn,
    info: StKanbanColumnMoveInfo<TColumn>,
  ) => void;
}

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

const MOUSE_SENSOR_OPTIONS = { activationConstraint: { distance: 8 } };
const TOUCH_SENSOR_OPTIONS = {
  activationConstraint: { delay: 200, tolerance: 6 },
};
// Enter não pega o item: no card, Enter chama `onCardDoubleClick`.
const KEYBOARD_CODES: KeyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
};
const KEYBOARD_SENSOR_OPTIONS = {
  coordinateGetter: sortableKeyboardCoordinates,
  keyboardCodes: KEYBOARD_CODES,
};
const MEASURING = { droppable: { strategy: MeasuringStrategy.Always } };
const DROP_ANIMATION: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: "0.4" } },
  }),
};
const SCREEN_READER_INSTRUCTIONS = {
  draggable:
    "Para pegar o item, pressione a barra de espaço. Use as setas para mover o item. Pressione a barra de espaço outra vez para soltar o item, ou pressione Esc para cancelar.",
};
const LOADING_CARDS = [3, 2, 1, 2];

// Anima também os itens que mudam de lugar depois que o arrasto termina.
const animateLayoutChanges: AnimateLayoutChanges = (args) =>
  defaultAnimateLayoutChanges({ ...args, wasDragging: true });

// O portal da cópia arrastada precisa de `document.body`: só no cliente.
const subscribeToNothing = () => () => {};
const getIsMounted = () => true;
const getIsMountedOnServer = () => false;

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const tint = (color: string, percent: number) =>
  `color-mix(in oklab, ${color} ${percent}%, transparent)`;

function initialsOf(assignee: StKanbanAssignee) {
  if (assignee.initials) return assignee.initials;
  return assignee.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

function KanbanCardContent({ card }: { card: StKanbanItem }) {
  const { assignee } = card;
  const hasHeader =
    card.label != null || card.icon != null || card.badge != null;
  const hasFooter = assignee != null || card.code != null || !!card.dotColor;

  return (
    <>
      {hasHeader ? (
        <div className="flex items-start justify-between gap-2">
          <div
            data-slot="kanban-card-label"
            className="flex min-w-0 items-center gap-1.5 text-[11px] leading-5 font-semibold text-primary uppercase [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            {card.icon}
            <span className="truncate">{card.label}</span>
          </div>
          {card.badge != null ? (
            <span
              data-slot="kanban-card-badge"
              className={cn(
                "shrink-0 rounded-full px-2 text-[11px] leading-5 font-medium whitespace-nowrap tabular-nums",
                !card.highlight && "bg-muted text-muted-foreground",
                card.highlight && !card.color && "bg-primary/10 text-primary",
              )}
              style={
                card.highlight && card.color
                  ? {
                      color: card.color,
                      backgroundColor: tint(card.color, 14),
                    }
                  : undefined
              }
            >
              {card.badge}
            </span>
          ) : null}
        </div>
      ) : null}

      <p
        data-slot="kanban-card-title"
        className="text-[13px] leading-snug font-semibold wrap-break-word"
      >
        {card.title}
      </p>

      {card.tags && card.tags.length > 0 ? (
        <ul
          data-slot="kanban-card-tags"
          aria-label="Etiquetas"
          className="flex flex-wrap gap-1"
        >
          {card.tags.map((tag, index) => (
            <li
              key={`${tag.label}-${index}`}
              data-slot="kanban-card-tag"
              className={cn(
                "rounded-sm px-1.5 text-[10px] leading-4 font-medium",
                !tag.color && "bg-muted text-muted-foreground",
              )}
              style={
                tag.color
                  ? { color: tag.color, backgroundColor: tint(tag.color, 14) }
                  : undefined
              }
            >
              {tag.label}
            </li>
          ))}
        </ul>
      ) : null}

      {card.subtitle != null ? (
        <div
          data-slot="kanban-card-subtitle"
          className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0"
        >
          {card.subtitle}
        </div>
      ) : null}

      {hasFooter ? (
        <div className="mt-1 flex items-center justify-between gap-2">
          {assignee ? (
            <div
              data-slot="kanban-card-assignee"
              className="flex min-w-0 items-center gap-1.5"
            >
              <Avatar size="sm">
                {assignee.avatarUrl ? (
                  <AvatarImage src={assignee.avatarUrl} alt="" />
                ) : null}
                <AvatarFallback className="bg-primary text-[10px] font-semibold text-primary-foreground group-data-[size=sm]/avatar:text-[10px]">
                  {initialsOf(assignee)}
                </AvatarFallback>
              </Avatar>
              <span className="truncate text-xs">{assignee.name}</span>
            </div>
          ) : (
            <span />
          )}
          <div className="flex shrink-0 items-center gap-1.5">
            {card.dotColor ? (
              <span
                data-slot="kanban-card-dot"
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: card.dotColor }}
              />
            ) : null}
            {card.code != null ? (
              <span
                data-slot="kanban-card-code"
                className="font-mono text-xs text-muted-foreground tabular-nums"
              >
                {card.code}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

/**
 * Moldura do card: borda, cor lateral e destaque. Não conhece o arrasto.
 * É uma `div` (e não `article`): o card focável recebe `role="button"`, que
 * não é permitido em `article`.
 */
function KanbanCardFrame({
  card,
  className,
  style,
  ...props
}: ComponentProps<"div"> & { card: StKanbanItem }) {
  return (
    <div
      data-slot="kanban-card"
      data-card-id={String(card.id)}
      data-highlight={card.highlight ? "" : undefined}
      className={cn(
        "relative flex min-w-0 shrink-0 flex-col gap-1 rounded-md border border-l-[3px] border-l-primary bg-card px-3 py-2 text-sm text-card-foreground shadow-xs",
        card.highlight &&
          !card.color &&
          "bg-[color-mix(in_oklab,--theme(--color-primary)_8%,--theme(--color-card))]",
        className,
      )}
      style={{
        ...(card.color ? { borderLeftColor: card.color } : null),
        ...(card.highlight && card.color
          ? {
              backgroundImage: `linear-gradient(${tint(card.color, 8)}, ${tint(card.color, 8)})`,
            }
          : null),
        ...style,
      }}
      {...props}
    />
  );
}

interface KanbanSortableCardProps {
  sortableKey: string;
  card: StKanbanItem;
  /** Nome acessível quando o card é focável. */
  label: string;
  draggable: boolean;
  /** Um arrasto está em andamento: Enter não abre o card. */
  dragActive: boolean;
  className?: string;
  children: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onOpen?: (
    event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>,
  ) => void;
}

function KanbanSortableCard({
  sortableKey,
  card,
  label,
  draggable,
  dragActive,
  className,
  children,
  onClick,
  onOpen,
}: KanbanSortableCardProps) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableKey,
    data: { type: "card" },
    disabled: !draggable,
    animateLayoutChanges,
    attributes: { roleDescription: "card arrastável" },
  });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };
  const clickable = !!onClick || !!onOpen;

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (draggable) listeners?.onKeyDown?.(event);
    if (dragActive || event.target !== event.currentTarget) return;
    // Enter abre o card (`onCardDoubleClick`); sem ele, Enter faz o clique.
    // Espaço faz o clique quando o card não é arrastável (no arrastável,
    // Espaço pega o card).
    if (event.key === "Enter" && onOpen) {
      event.preventDefault();
      onOpen(event);
    } else if (
      onClick &&
      (event.key === "Enter" || (!draggable && event.key === " "))
    ) {
      event.preventDefault();
      event.currentTarget.click();
    }
  };
  const focusable = draggable || clickable;

  return (
    <KanbanCardFrame
      ref={setNodeRef}
      card={card}
      style={style}
      className={cn(
        "transition-shadow",
        draggable && "cursor-grab touch-manipulation",
        !draggable && clickable && "cursor-pointer",
        (draggable || !!onOpen) && "select-none",
        (draggable || clickable) && cn(FOCUS_RING, "hover:shadow-sm"),
        isDragging && "opacity-40",
        className,
      )}
      {...(draggable
        ? { ...attributes, ...listeners }
        : clickable
          ? { role: "button", tabIndex: 0 }
          : null)}
      aria-label={focusable ? label : undefined}
      data-dragging={isDragging ? "" : undefined}
      onClick={onClick}
      onDoubleClick={onOpen}
      onKeyDown={focusable ? handleKeyDown : undefined}
    >
      {children}
    </KanbanCardFrame>
  );
}

interface KanbanColumnHeaderProps {
  column: StKanbanColumn;
  /** Prefixo dos ids do título e do contador (para `aria-labelledby`). */
  idPrefix?: string;
  count: number;
  highlightCount: number;
  /** Esconde os contadores (estado `loading`). */
  hideCounts?: boolean;
  onTitleClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Alça de arrasto da coluna. */
  handle?: ReactNode;
}

function KanbanColumnHeader({
  column,
  idPrefix,
  count,
  highlightCount,
  hideCounts,
  onTitleClick,
  handle,
}: KanbanColumnHeaderProps) {
  const hasLimit =
    typeof column.limit === "number" && Number.isFinite(column.limit);
  const overLimit = hasLimit && count > (column.limit as number);
  const title = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "size-2 shrink-0 rounded-full",
          !column.color && "bg-muted-foreground/60",
        )}
        style={column.color ? { backgroundColor: column.color } : undefined}
      />
      <span
        id={idPrefix ? `${idPrefix}-title` : undefined}
        data-slot="kanban-column-title"
        className="truncate text-sm font-semibold"
      >
        {column.title}
      </span>
      {hideCounts ? null : (
        <>
          <span
            id={idPrefix ? `${idPrefix}-count` : undefined}
            data-slot="kanban-column-count"
            data-over-limit={overLimit ? "" : undefined}
            className={cn(
              "inline-flex h-5 min-w-5 shrink-0 items-center justify-center gap-1 rounded-full bg-background px-1.5 text-xs font-medium tabular-nums",
              overLimit && "bg-destructive/10 text-destructive",
            )}
          >
            {overLimit ? (
              <TriangleAlert className="size-3" aria-hidden="true" />
            ) : null}
            {hasLimit ? `${count}/${column.limit}` : count}
            {" "}
            <span className="sr-only">
              {count === 1 ? "card" : "cards"}
              {hasLimit
                ? `, limite de ${column.limit}${overLimit ? ", limite excedido" : ""}`
                : ""}
            </span>
          </span>
          {highlightCount > 0 ? (
            <span
              data-slot="kanban-column-highlight-count"
              className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-destructive/10 px-1.5 text-xs font-medium text-destructive tabular-nums"
            >
              {highlightCount}
              <span className="sr-only"> em destaque</span>
            </span>
          ) : null}
        </>
      )}
    </>
  );

  return (
    <header
      data-slot="kanban-column-header"
      className="flex min-h-10 items-center gap-2 px-3 py-1.5"
    >
      {onTitleClick ? (
        <button
          type="button"
          data-slot="kanban-column-button"
          className={cn(
            "flex min-w-0 cursor-pointer items-center gap-2 rounded-sm text-left hover:opacity-80",
            FOCUS_RING,
          )}
          onClick={onTitleClick}
        >
          {title}
        </button>
      ) : (
        <div className="flex min-w-0 items-center gap-2">{title}</div>
      )}

      {column.description != null || handle ? (
        <div className="ml-auto flex min-w-0 items-center">
          {column.description != null ? (
            <span
              data-slot="kanban-column-description"
              className="truncate text-xs text-muted-foreground"
            >
              {column.description}
            </span>
          ) : null}
          {handle}
        </div>
      ) : null}
    </header>
  );
}

const COLUMN_CLASS_NAME =
  "group/kanban-column flex min-w-0 flex-col rounded-lg border-t-[3px] border-t-muted-foreground/40 bg-muted";
// Cada coluna tem a rolagem dela: o cabeçalho fica fixo e a lista rola.
const COLUMN_CONTENT_CLASS_NAME =
  "flex max-h-[80dvh] min-h-16 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-2 pb-2";

interface KanbanSortableColumnProps {
  sortableKey: string;
  column: StKanbanColumn;
  cardKeys: string[];
  draggable: boolean;
  count: number;
  highlightCount: number;
  hideCounts: boolean;
  className?: string;
  listClassName?: string;
  children: ReactNode;
  onTitleClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  idPrefix: string;
  /** A lista só tem `role="list"` quando contém cards. */
  listRole: boolean;
  /** Põe a lista na ordem do Tab, para rolar pelo teclado sem cards focáveis. */
  listFocusable: boolean;
}

function KanbanSortableColumn({
  sortableKey,
  column,
  cardKeys,
  draggable,
  count,
  highlightCount,
  hideCounts,
  className,
  listClassName,
  children,
  onTitleClick,
  idPrefix,
  listRole,
  listFocusable,
}: KanbanSortableColumnProps) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: sortableKey,
    data: { type: "column" },
    // A coluna sempre recebe cards, mesmo quando ela não pode ser arrastada.
    disabled: { draggable: !draggable, droppable: false },
    animateLayoutChanges,
    attributes: { roleDescription: "coluna arrastável" },
  });
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    ...(column.color ? { borderTopColor: column.color } : null),
  };
  const handleTitle =
    typeof column.title === "string"
      ? `Mover a coluna ${column.title}`
      : "Mover a coluna";
  const handleId = `${idPrefix}-handle`;
  const titleId = `${idPrefix}-title`;
  const labelledBy = hideCounts ? titleId : `${titleId} ${idPrefix}-count`;

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={titleId}
      data-slot="kanban-column"
      data-column-id={String(column.id)}
      data-dragging={isDragging ? "" : undefined}
      className={cn(COLUMN_CLASS_NAME, isDragging && "opacity-40", className)}
      style={style}
    >
      <KanbanColumnHeader
        column={column}
        idPrefix={idPrefix}
        count={count}
        highlightCount={highlightCount}
        hideCounts={hideCounts}
        onTitleClick={onTitleClick}
        handle={
          draggable ? (
            <button
              type="button"
              ref={setActivatorNodeRef}
              id={handleId}
              data-slot="kanban-column-handle"
              title={handleTitle}
              className={cn(
                // Escondida, a alça tem largura zero: a descrição fica rente à borda.
                "flex h-6 w-0 shrink-0 cursor-grab touch-none items-center justify-center overflow-hidden rounded-sm text-muted-foreground opacity-0 transition-[width,margin,opacity] group-hover/kanban-column:ml-1 group-hover/kanban-column:w-6 group-hover/kanban-column:opacity-100 hover:bg-background hover:text-foreground focus-visible:ml-1 focus-visible:w-6 focus-visible:opacity-100 pointer-coarse:ml-1 pointer-coarse:w-6 pointer-coarse:opacity-100",
                FOCUS_RING,
              )}
              {...attributes}
              {...listeners}
              // "Mover a coluna" + o título (que pode não ser texto).
              aria-label="Mover a coluna"
              aria-labelledby={`${handleId} ${titleId}`}
            >
              <GripVertical className="size-4" aria-hidden="true" />
            </button>
          ) : null
        }
      />
      <SortableContext items={cardKeys} strategy={verticalListSortingStrategy}>
        <div
          data-slot="kanban-column-content"
          role={listRole ? "list" : undefined}
          aria-labelledby={listRole ? labelledBy : undefined}
          tabIndex={listFocusable ? 0 : undefined}
          className={cn(
            COLUMN_CONTENT_CLASS_NAME,
            listFocusable && FOCUS_RING,
            listClassName,
          )}
        >
          {children}
        </div>
      </SortableContext>
    </section>
  );
}

function StKanban<
  TItem extends StKanbanItem = StKanbanItem,
  TColumn extends StKanbanColumn = StKanbanColumn,
>({
  columns,
  items,
  loading = false,
  emptyContent,
  className,
  columnClassName,
  listClassName,
  cardClassName,
  renderCard,
  getCardLabel,
  "aria-label": ariaLabel = "Quadro kanban",
  onCardClick,
  onCardDoubleClick,
  onColumnClick,
  onCardMove,
  onColumnMove,
}: StKanbanProps<TItem, TColumn>) {
  const baseId = useId();
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getIsMounted,
    getIsMountedOnServer,
  );

  const base = useMemo(() => buildBoard(columns, items), [columns, items]);
  const columnByKey = useMemo(() => {
    const map = new Map<string, TColumn>();
    for (const column of columns) {
      const key = columnKeyOf(column.id);
      if (!map.has(key)) map.set(key, column);
    }
    return map;
  }, [columns]);

  // Cópia temporária do quadro, só durante o arrasto (prévia da posição nova).
  // Fora do arrasto o quadro mostra sempre as props.
  const [draft, setDraft] = useState<KanbanBoard<TItem> | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const board = draft ?? base;

  // Espelho do quadro atual para os handlers do arrasto: dois eventos podem
  // chegar antes do próximo render.
  const boardRef = useRef(board);
  useLayoutEffect(() => {
    boardRef.current = board;
  });
  const originRef = useRef<KanbanBoard<TItem> | null>(null);
  const lastOverRef = useRef<UniqueIdentifier | null>(null);
  const recentlyMovedRef = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      recentlyMovedRef.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [draft]);

  const cardsDraggable = !!onCardMove && !loading;
  const columnsDraggable = !!onColumnMove && !loading;
  const cardsFocusable =
    cardsDraggable || !!onCardClick || !!onCardDoubleClick;
  const boardHasFocusable =
    (cardsFocusable && !loading && items.length > 0) ||
    columnsDraggable ||
    !!onColumnClick;

  const sensors = useSensors(
    useSensor(MouseSensor, MOUSE_SENSOR_OPTIONS),
    useSensor(TouchSensor, TOUCH_SENSOR_OPTIONS),
    useSensor(KeyboardSensor, KEYBOARD_SENSOR_OPTIONS),
  );

  // Alvo do arrasto. Para um card, vale o que está sob o ponteiro (e não a
  // maior sobreposição): no espaço entre as colunas a sobreposição muda a
  // cada prévia. Sem alvo, o último alvo continua válido.
  const collisionDetection = useCallback<CollisionDetection>(
    (args) => {
      if (isColumnKey(args.active.id)) {
        return closestCenter({
          ...args,
          droppableContainers: args.droppableContainers.filter((container) =>
            isColumnKey(container.id),
          ),
        });
      }

      let overId: UniqueIdentifier | null;
      if (args.pointerCoordinates) {
        // Um card escondido pela rolagem da coluna tem o retângulo fora da
        // coluna. Ele só vale como alvo se a coluna dele está sob o ponteiro.
        const pointerCollisions = pointerWithin(args);
        const columnsUnderPointer = new Set(
          pointerCollisions
            .map((collision) => collision.id)
            .filter((id) => isColumnKey(id)),
        );
        overId = getFirstCollision(
          pointerCollisions.filter(
            ({ id }) =>
              isColumnKey(id) ||
              columnsUnderPointer.has(findCard(board, String(id))?.column ?? ""),
          ),
          "id",
        );
        // Ponteiro fora de todas as colunas e sem alvo anterior.
        if (overId == null && lastOverRef.current == null) {
          overId = getFirstCollision(rectIntersection(args), "id");
        }
      } else {
        // O arrasto por teclado não tem ponteiro.
        overId = getFirstCollision(rectIntersection(args), "id");
      }

      if (overId != null) {
        // Sobre a área vazia da coluna: usa o card mais próximo dela.
        if (isColumnKey(overId)) {
          const columnCards = board.cards[overId] ?? [];
          if (columnCards.length > 0) {
            const keys = new Set(columnCards.map((card) => cardKeyOf(card.id)));
            overId =
              closestCenter({
                ...args,
                droppableContainers: args.droppableContainers.filter(
                  (container) => keys.has(String(container.id)),
                ),
              })[0]?.id ?? overId;
          }
        }
        lastOverRef.current = overId;
        return [{ id: overId }];
      }

      // O card acabou de entrar em outra coluna e o layout mudou: o alvo é o
      // próprio card, para ele não voltar para a coluna anterior.
      if (recentlyMovedRef.current) lastOverRef.current = args.active.id;
      return lastOverRef.current != null ? [{ id: lastOverRef.current }] : [];
    },
    [board],
  );

  const resetDrag = () => {
    originRef.current = null;
    lastOverRef.current = null;
    recentlyMovedRef.current = false;
    setDraft(null);
    setActiveKey(null);
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    const current = boardRef.current;
    originRef.current = current;
    lastOverRef.current = null;
    setDraft(current);
    setActiveKey(String(active.id));
  };

  // Prévia: o card entra na coluna que está sob o ponteiro. A ordem dentro da
  // mesma coluna é mostrada pelo `SortableContext` e só é aplicada ao soltar.
  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over || isColumnKey(active.id)) return;
    const current = boardRef.current;
    const activeId = String(active.id);
    const overId = String(over.id);
    const from = findCard(current, activeId);
    const toColumn = isColumnKey(overId)
      ? overId
      : findCard(current, overId)?.column;
    if (!from || !toColumn || from.column === toColumn) return;

    const target = current.cards[toColumn] ?? [];
    let toIndex = target.length;
    if (!isColumnKey(overId)) {
      const overIndex = target.findIndex(
        (card) => cardKeyOf(card.id) === overId,
      );
      const translated = active.rect.current.translated;
      const isBelowOver =
        translated != null && translated.top > over.rect.top + over.rect.height;
      if (overIndex >= 0) toIndex = overIndex + (isBelowOver ? 1 : 0);
    }

    const next = moveCardToColumn(current, activeId, toColumn, toIndex);
    if (next === current) return;
    recentlyMovedRef.current = true;
    boardRef.current = next;
    setDraft(next);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    const origin = originRef.current;
    const current = boardRef.current;
    resetDrag();
    if (!origin || !over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    if (isColumnKey(activeId)) {
      const column = columnByKey.get(activeId);
      const overColumn = isColumnKey(overId)
        ? overId
        : findCard(current, overId)?.column;
      const fromIndex = origin.order.indexOf(activeId);
      const toIndex = overColumn ? origin.order.indexOf(overColumn) : -1;
      if (!column || fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
        return;
      }
      const ordered = origin.order.flatMap((key) => {
        const item = columnByKey.get(key);
        return item ? [item] : [];
      });
      onColumnMove?.(column, {
        fromIndex,
        toIndex,
        columns: moveInArray(ordered, fromIndex, toIndex),
      });
      return;
    }

    const location = findCard(current, activeId);
    if (!location) return;
    let final = current;
    if (isColumnKey(overId)) {
      final = moveCardToColumn(
        current,
        activeId,
        overId,
        current.cards[overId]?.length ?? 0,
      );
    } else {
      const overLocation = findCard(current, overId);
      if (overLocation?.column === location.column) {
        final = reorderCard(
          current,
          location.column,
          location.index,
          overLocation.index,
        );
      } else if (overLocation) {
        final = moveCardToColumn(
          current,
          activeId,
          overLocation.column,
          overLocation.index,
        );
      }
    }

    const from = findCard(origin, activeId);
    const to = findCard(final, activeId);
    if (!from || !to) return;
    if (from.column === to.column && from.index === to.index) return;
    const fromColumn = columnByKey.get(from.column);
    const toColumn = columnByKey.get(to.column);
    if (!fromColumn || !toColumn) return;
    onCardMove?.(origin.cards[from.column][from.index], {
      fromColumn,
      toColumn,
      fromIndex: from.index,
      toIndex: to.index,
      items: flattenBoard(final, columnByKey, items),
    });
  };

  // Textos do leitor de tela. Sem isto, o dnd-kit anuncia em inglês e com os
  // ids internos.
  const columnTitleText = (key: string) => {
    const title = columnByKey.get(key)?.title;
    return typeof title === "string" ? title : undefined;
  };
  const describeColumn = (key: string) => {
    const title = columnTitleText(key);
    return title ? `a coluna ${title}` : "a coluna";
  };
  const describe = (id: UniqueIdentifier) => {
    const key = String(id);
    if (isColumnKey(key)) return describeColumn(key);
    const location = findCard(boardRef.current, key);
    return location
      ? `o card ${boardRef.current.cards[location.column][location.index].title}`
      : "o card";
  };
  /** "na coluna X, posição 2 de 5" para o alvo `id` no quadro atual. */
  const describePosition = (id: UniqueIdentifier) => {
    const key = String(id);
    const current = boardRef.current;
    if (isColumnKey(key)) {
      const index = current.order.indexOf(key);
      return index >= 0
        ? `posição ${index + 1} de ${current.order.length}`
        : describeColumn(key);
    }
    const location = findCard(current, key);
    if (!location) return "";
    const total = current.cards[location.column].length;
    return `${describeColumn(location.column).replace(/^a /, "na ")}, posição ${location.index + 1} de ${total}`;
  };
  const describeTarget = (
    activeId: UniqueIdentifier,
    overId: UniqueIdentifier,
  ) => {
    // Card sobre a área vazia de uma coluna.
    if (!isColumnKey(activeId) && isColumnKey(overId)) {
      return describeColumn(String(overId)).replace(/^a /, "na ");
    }
    return describePosition(overId);
  };
  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Pegou ${describe(active.id)}, ${describePosition(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over
        ? `${capitalize(describe(active.id))} está ${describeTarget(active.id, over.id)}.`
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? `Soltou ${describe(active.id)} ${describeTarget(active.id, over.id)}.`
        : `Soltou ${describe(active.id)} fora de uma posição válida.`,
    onDragCancel: ({ active }) =>
      `Movimento cancelado: ${describe(active.id)} voltou para a posição de origem.`,
  };

  const cardLabel = (card: TItem, column: TColumn) => {
    if (getCardLabel) return getCardLabel(card, column);
    const parts = [card.title];
    if (card.assignee) parts.push(`responsável: ${card.assignee.name}`);
    if (card.tags?.length) {
      parts.push(`etiquetas: ${card.tags.map((tag) => tag.label).join(", ")}`);
    }
    if (card.highlight) parts.push("em destaque");
    return parts.join(", ");
  };

  const cardContent = (card: TItem, column: TColumn) =>
    renderCard ? renderCard(card, column) : <KanbanCardContent card={card} />;

  const renderOverlay = () => {
    if (!activeKey) return null;

    if (isColumnKey(activeKey)) {
      const column = columnByKey.get(activeKey);
      if (!column) return null;
      const cards = board.cards[activeKey] ?? [];
      return (
        <section
          data-slot="kanban-column-overlay"
          className={cn(
            COLUMN_CLASS_NAME,
            "h-full cursor-grabbing shadow-lg",
            columnClassName,
          )}
          style={column.color ? { borderTopColor: column.color } : undefined}
        >
          <KanbanColumnHeader
            column={column}
            count={cards.length}
            highlightCount={cards.filter((card) => card.highlight).length}
          />
          <div
            className={cn(
              COLUMN_CONTENT_CLASS_NAME,
              listClassName,
              "overflow-hidden",
            )}
          >
            {cards.map((card) => (
              <KanbanCardFrame
                key={cardKeyOf(card.id)}
                card={card}
                className={cardClassName}
              >
                {cardContent(card, column)}
              </KanbanCardFrame>
            ))}
          </div>
        </section>
      );
    }

    const location = findCard(board, activeKey);
    const column = location ? columnByKey.get(location.column) : undefined;
    if (!location || !column) return null;
    const card = board.cards[location.column][location.index];
    return (
      <KanbanCardFrame
        card={card}
        data-slot="kanban-card-overlay"
        className={cn("cursor-grabbing shadow-lg", cardClassName)}
      >
        {cardContent(card, column)}
      </KanbanCardFrame>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      measuring={MEASURING}
      collisionDetection={collisionDetection}
      accessibility={{
        announcements,
        screenReaderInstructions: SCREEN_READER_INSTRUCTIONS,
      }}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={resetDrag}
    >
      <div
        role="group"
        aria-label={ariaLabel}
        data-slot="kanban"
        data-dragging={activeKey ? "" : undefined}
        aria-busy={loading || undefined}
        // Sem nada focável, o quadro entra no Tab para rolar pelo teclado.
        tabIndex={boardHasFocusable ? undefined : 0}
        className={cn(
          "relative grid w-full min-w-0 auto-cols-[minmax(15rem,1fr)] grid-flow-col items-stretch gap-3 overflow-x-auto",
          !boardHasFocusable && FOCUS_RING,
          className,
        )}
      >
        {loading ? (
          <span role="status" className="sr-only">
            Carregando quadro…
          </span>
        ) : null}
        <SortableContext
          items={board.order}
          strategy={horizontalListSortingStrategy}
        >
          {board.order.map((key, columnIndex) => {
            const column = columnByKey.get(key);
            if (!column) return null;
            const cards = board.cards[key] ?? [];
            return (
              <KanbanSortableColumn
                key={key}
                sortableKey={key}
                idPrefix={`${baseId}-column-${columnIndex}`}
                listRole={!loading && cards.length > 0}
                listFocusable={!loading && cards.length > 0 && !cardsFocusable}
                column={column}
                cardKeys={loading ? [] : cards.map((card) => cardKeyOf(card.id))}
                draggable={columnsDraggable}
                count={cards.length}
                highlightCount={cards.filter((card) => card.highlight).length}
                hideCounts={loading}
                className={columnClassName}
                listClassName={listClassName}
                onTitleClick={
                  onColumnClick
                    ? (event) => onColumnClick(column, cards, event)
                    : undefined
                }
              >
                {loading ? (
                  Array.from(
                    { length: LOADING_CARDS[columnIndex % LOADING_CARDS.length] },
                    (_, index) => (
                      <Skeleton
                        key={index}
                        data-slot="kanban-card-skeleton"
                        className="h-22 shrink-0 rounded-md bg-card"
                      />
                    ),
                  )
                ) : cards.length > 0 ? (
                  cards.map((card) => (
                    <div
                      key={cardKeyOf(card.id)}
                      role="listitem"
                      data-slot="kanban-card-item"
                      className="flex min-w-0 shrink-0 flex-col"
                    >
                      <KanbanSortableCard
                        sortableKey={cardKeyOf(card.id)}
                        card={card}
                        label={cardLabel(card, column)}
                        draggable={cardsDraggable}
                        dragActive={activeKey !== null}
                        className={cardClassName}
                        onClick={
                          onCardClick
                            ? (event) => onCardClick(card, column, event)
                            : undefined
                        }
                        onOpen={
                          onCardDoubleClick
                            ? (event) => onCardDoubleClick(card, column, event)
                            : undefined
                        }
                      >
                        {cardContent(card, column)}
                      </KanbanSortableCard>
                    </div>
                  ))
                ) : emptyContent != null ? (
                  <div
                    data-slot="kanban-column-empty"
                    className="flex flex-1 items-center justify-center px-2 py-4 text-center text-xs text-muted-foreground"
                  >
                    {emptyContent}
                  </div>
                ) : null}
              </KanbanSortableColumn>
            );
          })}
        </SortableContext>
      </div>

      {mounted
        ? createPortal(
            <DragOverlay dropAnimation={DROP_ANIMATION} zIndex={1000}>
              {renderOverlay()}
            </DragOverlay>,
            document.body,
          )
        : null}
    </DndContext>
  );
}

export { StKanban };
export type {
  StKanbanAssignee,
  StKanbanCardMoveInfo,
  StKanbanColumn,
  StKanbanColumnMoveInfo,
  StKanbanItem,
  StKanbanProps,
  StKanbanTag,
};
