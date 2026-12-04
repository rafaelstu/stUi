import { useId, useState, type MouseEvent, type ReactNode } from "react";
import { ChevronRight, Star } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

import { cn } from "cn";
import { StLazyIconRenderer } from "./st-lazy-icon-renderer";
import { stNavItemContainsUrl } from "./st-nav-search";

const collapsiblePanelClass =
  "h-[var(--collapsible-panel-height)] overflow-hidden transition-[height] duration-200 ease-out motion-reduce:transition-none data-ending-style:h-0 data-starting-style:h-0";

export interface StNavItem {
  title: string;
  icon: string;
  /** Texto de apoio. As palavras dele também entram na busca do menu. */
  description?: string;
  url?: string;
  /**
   * Termos extras para a busca do menu (sinônimos, siglas, nomes antigos).
   * Não aparecem na tela.
   */
  keywords?: string[];
  items?: StNavItem[];
  /** Selo exibido à direita do item (ex.: contagem de pendências). */
  badge?: ReactNode;
  /**
   * Texto do selo para leitores de tela (ex.: `"3 pedidos novos"`). Sem ele,
   * o conteúdo do selo é lido junto com o título.
   */
  badgeLabel?: string;
}

export interface ItemProps {
  item: StNavItem;
  onItemClick?: (item: StNavItem) => void;
  checkAccess: (item: StNavItem) => boolean;
  isFavorite?: (url?: string) => boolean;
  onToggleFavorite?: (url: string) => void;
}

export interface StNavGroupProps {
  id: string;
  title: string;
  items: StNavItem[];
  isCollapsed?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /**
   * Chamado ao ativar um item. Quando informado, a navegação nativa do link é
   * cancelada (o app navega). Ctrl/⌘/Shift + clique e clique do meio sempre
   * seguem o comportamento do navegador (abrir em nova aba/janela).
   */
  onItemClick?: (item: StNavItem) => void;
  canAccessItem?: (item: StNavItem) => boolean;
  onAccessDenied?: (item: StNavItem) => void;
  favoriteUrls?: string[];
  onToggleFavorite?: (url: string) => void;
  /** Mantém o grupo e os subgrupos abertos enquanto a busca está ativa. */
  searchActive?: boolean;
  /**
   * URL da página atual. O item correspondente recebe `aria-current="page"`
   * e destaque visual; os ramos que o contêm começam abertos.
   */
  activeUrl?: string;
}

/**
 * Dados de um grupo de navegação.
 *
 * Os estados de abertura e o modo colapsado são controlados pelo
 * `StSidebar`, por isso não fazem parte do dado de entrada.
 */
export type StNavGroupData = Omit<
  StNavGroupProps,
  "open" | "onOpenChange" | "isCollapsed" | "searchActive" | "activeUrl"
> & {
  /** Termos extras para a busca do menu. Não aparecem na tela. */
  keywords?: string[];
};

/** Clique que o navegador trata sozinho (nova aba/janela, menu de contexto). */
const isModifiedClick = (event: MouseEvent) =>
  event.button !== 0 ||
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey;

/**
 * Trata o clique num item folha: respeita cliques modificados, bloqueia itens
 * sem acesso e delega a navegação para `onItemClick` quando houver.
 */
const activateLeaf = (
  event: MouseEvent<HTMLElement>,
  item: StNavItem,
  checkAccess: (item: StNavItem) => boolean,
  onItemClick?: (item: StNavItem) => void,
  onNavigate?: () => void,
) => {
  if (item.url && isModifiedClick(event)) return;

  if (!checkAccess(item)) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  if (onItemClick || !item.url) {
    event.preventDefault();
    event.stopPropagation();
  }
  onItemClick?.(item);
  onNavigate?.();
};

/** Botão de favorito (toggle). O nome é fixo e o estado vai em `aria-pressed`. */
const FavoriteStar = ({
  active,
  itemTitle,
  onToggle,
  revealClass,
  positionClass,
}: {
  active?: boolean;
  itemTitle: string;
  onToggle?: () => void;
  revealClass?: string;
  positionClass?: string;
}) => (
  <button
    type="button"
    data-slot="st-nav-favorite"
    aria-label={`Adicionar ${itemTitle} aos favoritos`}
    aria-pressed={Boolean(active)}
    title={active ? "Remover dos favoritos" : "Adicionar aos favoritos"}
    onClick={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onToggle?.();
    }}
    className={cn(
      "inline-flex size-6 shrink-0 items-center justify-center rounded transition-opacity outline-hidden focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-sidebar-ring motion-reduce:transition-none",
      active
        ? "text-yellow-500 opacity-100"
        : cn(
            "text-muted-foreground opacity-0 hover:text-yellow-500 pointer-coarse:opacity-100",
            revealClass,
          ),
      positionClass,
    )}
  >
    <Star
      className="h-3.5 w-3.5"
      fill={active ? "currentColor" : "none"}
      aria-hidden="true"
    />
  </button>
);

/** Selo do item. Com `badgeLabel`, o leitor de tela lê o texto descritivo. */
const NavBadge = ({ item, className }: { item: StNavItem; className?: string }) => {
  if (item.badge === undefined || item.badge === null || item.badge === false) {
    return null;
  }
  return (
    <>
      <span
        data-slot="st-nav-badge"
        aria-hidden={item.badgeLabel ? true : undefined}
        className={cn(
          "ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md bg-sidebar-primary px-1 text-[11px] leading-none font-medium text-sidebar-primary-foreground tabular-nums",
          className,
        )}
      >
        {item.badge}
      </span>
      {item.badgeLabel ? <span className="sr-only">, {item.badgeLabel}</span> : null}
    </>
  );
};

const NavItemLabel = ({
  item,
  isCollapsed,
}: {
  item: StNavItem;
  isCollapsed?: boolean;
}) => (
  <div
    className={cn(
      "relative flex w-full min-w-0 gap-2",
      isCollapsed ? "flex-col items-center" : "flex-row items-center",
    )}
  >
    <StLazyIconRenderer
      icon={item.icon}
      alt=""
      className="h-4 w-4 shrink-0"
    />
    <span
      className={cn(
        "min-w-0 wrap-break-word",
        isCollapsed ? "w-full text-center text-[10px]" : "flex-1 text-left",
      )}
    >
      {item.title}
    </span>
    <NavBadge
      item={item}
      className={isCollapsed ? "absolute -top-1 right-0 h-4 min-w-4 text-[10px]" : undefined}
    />
  </div>
);

interface NavTreeNodeProps {
  item: StNavItem;
  depth: number;
  path: string;
  isCollapsed: boolean;
  forceOpen?: boolean;
  onItemClick?: (item: StNavItem) => void;
  checkAccess: (item: StNavItem) => boolean;
  isFavorite: (url?: string) => boolean;
  onToggleFavorite?: (url: string) => void;
  activeUrl?: string;
}

interface CollapsedPopoverTreeProps {
  items: StNavItem[];
  depth: number;
  onItemClick?: (item: StNavItem) => void;
  checkAccess: (item: StNavItem) => boolean;
  isFavorite: (url?: string) => boolean;
  onToggleFavorite?: (url: string) => void;
  forceOpen?: boolean;
  activeUrl?: string;
  /** Chamado depois de ativar uma folha (fecha o popover). */
  onNavigate?: () => void;
}

/**
 * `<a href>` quando há URL; senão `<button>` (um `<a>` sem href não recebe
 * foco nem é anunciado como link). Repassa todas as props e a `ref`, pois é
 * usado como `render` de componentes Base UI (tooltip, botões do menu).
 */
const LeafElement = ({
  item,
  ref,
  children,
  ...rest
}: React.HTMLAttributes<HTMLElement> & {
  item: StNavItem;
  ref?: React.Ref<HTMLElement>;
  children?: ReactNode;
}) =>
  item.url ? (
    <a
      href={item.url}
      draggable={false}
      onDragStart={(event) => event.preventDefault()}
      ref={ref as React.Ref<HTMLAnchorElement>}
      {...rest}
    >
      {children}
    </a>
  ) : (
    <button type="button" ref={ref as React.Ref<HTMLButtonElement>} {...rest}>
      {children}
    </button>
  );

function NavLeafItem({
  item,
  depth,
  isCollapsed,
  onItemClick,
  checkAccess,
  isFavorite,
  onToggleFavorite,
  activeUrl,
}: Omit<NavTreeNodeProps, "path">) {
  const isActive = Boolean(activeUrl) && item.url === activeUrl;
  const handleClick = (event: MouseEvent<HTMLElement>) =>
    activateLeaf(event, item, checkAccess, onItemClick);

  if (depth > 0) {
    return (
      <SidebarMenuSubItem className="rounded-md">
        <SidebarMenuSubButton
          isActive={isActive}
          className={cn(
            "w-full hover:bg-foreground/10 focus-visible:bg-foreground/10",
            onToggleFavorite && item.url && "pr-7",
          )}
          render={
            <LeafElement item={item} onClick={handleClick}>
              <StLazyIconRenderer
                icon={item.icon}
                alt=""
                className="h-4 w-4 shrink-0"
              />
              <span className="min-w-0 flex-1 truncate text-left">
                {item.title}
              </span>
              <NavBadge item={item} />
            </LeafElement>
          }
        />
        {onToggleFavorite && item.url ? (
          <FavoriteStar
            active={isFavorite(item.url)}
            itemTitle={item.title}
            onToggle={() => onToggleFavorite(item.url!)}
            revealClass="group-hover/menu-sub-item:opacity-100 group-focus-within/menu-sub-item:opacity-100"
            positionClass="absolute right-0.5 top-1/2 -translate-y-1/2"
          />
        ) : null}
      </SidebarMenuSubItem>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={item.title}
        className={cn(
          "h-auto min-h-8 py-2",
          !isCollapsed && onToggleFavorite && item.url && "pr-7",
        )}
        render={
          <LeafElement item={item} onClick={handleClick}>
            <NavItemLabel item={item} isCollapsed={isCollapsed} />
          </LeafElement>
        }
      />
      {onToggleFavorite && item.url ? (
        <FavoriteStar
          active={isFavorite(item.url)}
          itemTitle={item.title}
          onToggle={() => onToggleFavorite(item.url!)}
          revealClass="group-hover/menu-item:opacity-100 group-focus-within/menu-item:opacity-100"
          positionClass={
            isCollapsed
              ? "absolute left-0 top-0" // o canto direito é do selo (contador)
              : "absolute right-0.5 top-1/2 -translate-y-1/2"
          }
        />
      ) : null}
    </SidebarMenuItem>
  );
}

function NavBranchItem({
  item,
  depth,
  path,
  forceOpen,
  onItemClick,
  checkAccess,
  isFavorite,
  onToggleFavorite,
  activeUrl,
}: Omit<NavTreeNodeProps, "isCollapsed">) {
  const containsActive = stNavItemContainsUrl(item, activeUrl);
  // Ramos que contêm a página atual começam abertos.
  const [open, setOpen] = useState(containsActive);
  const contentId = useId();
  const isOpen = Boolean(forceOpen) || open;

  const handleOpenChange = (nextOpen: boolean) => {
    if (forceOpen) return;
    if (nextOpen && !checkAccess(item)) return;
    setOpen(nextOpen);
  };

  const content = (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
      <SidebarMenuButton
        type="button"
        aria-expanded={isOpen}
        // O painel só existe aberto; não aponta para um id ausente.
        aria-controls={isOpen ? contentId : undefined}
        data-has-active={containsActive ? "" : undefined}
        className={cn(
          "h-auto min-h-8 py-2 data-has-active:font-medium",
          depth > 0 && "min-h-7 py-1.5",
        )}
        onClick={() => handleOpenChange(!isOpen)}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <StLazyIconRenderer
            icon={item.icon}
            alt=""
            className="h-4 w-4 shrink-0"
          />
          <span className="min-w-0 flex-1 text-left wrap-break-word">
            {item.title}
          </span>
          <NavBadge item={item} />
        </div>
        <ChevronRight
          aria-hidden="true"
          className={cn(
            "ml-auto h-4 w-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
            isOpen && "rotate-90",
          )}
        />
      </SidebarMenuButton>

      <CollapsibleContent id={contentId} className={collapsiblePanelClass}>
        <SidebarMenuSub
          aria-label={item.title}
          className="my-1 gap-1 rounded-md border-l border-sidebar-border bg-foreground/5 p-2"
        >
          {item.items?.map((child, index) => (
            <NavTreeNode
              key={`${path}-${index}-${child.title}`}
              item={child}
              depth={depth + 1}
              path={`${path}-${index}-${child.title}`}
              isCollapsed={false}
              forceOpen={forceOpen}
              onItemClick={onItemClick}
              checkAccess={checkAccess}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
              activeUrl={activeUrl}
            />
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );

  if (depth > 0) {
    return <SidebarMenuSubItem>{content}</SidebarMenuSubItem>;
  }

  return <SidebarMenuItem>{content}</SidebarMenuItem>;
}

function NavTreeNode(props: NavTreeNodeProps) {
  if (props.item.items?.length) {
    return <NavBranchItem {...props} />;
  }

  return <NavLeafItem {...props} />;
}

function PopoverLeaf({
  item,
  depth,
  onItemClick,
  checkAccess,
  isFavorite,
  onToggleFavorite,
  activeUrl,
  onNavigate,
}: Omit<CollapsedPopoverTreeProps, "items" | "forceOpen"> & {
  item: StNavItem;
}) {
  const isActive = Boolean(activeUrl) && item.url === activeUrl;
  const handleClick = (event: MouseEvent<HTMLElement>) =>
    activateLeaf(event, item, checkAccess, onItemClick, onNavigate);

  return (
    <li
      data-active={isActive ? "" : undefined}
      className="group flex items-center rounded-md transition-colors hover:bg-accent focus-within:bg-accent data-active:bg-accent data-active:font-medium"
    >
      <LeafElement
        item={item}
        aria-current={isActive ? "page" : undefined}
        onClick={handleClick}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md py-2 pr-2 text-sm text-popover-foreground outline-hidden hover:text-accent-foreground focus-visible:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
        style={{ paddingLeft: 12 + depth * 14 }}
      >
        <StLazyIconRenderer
          icon={item.icon}
          alt=""
          className="h-4 w-4 shrink-0"
        />
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        <NavBadge item={item} />
      </LeafElement>
      {onToggleFavorite && item.url ? (
        <FavoriteStar
          active={isFavorite(item.url)}
          itemTitle={item.title}
          onToggle={() => onToggleFavorite(item.url!)}
          revealClass="group-hover:opacity-100 group-focus-within:opacity-100"
          positionClass="mr-1"
        />
      ) : null}
    </li>
  );
}

function PopoverBranch({
  item,
  depth,
  forceOpen,
  onItemClick,
  checkAccess,
  isFavorite,
  onToggleFavorite,
  activeUrl,
  onNavigate,
}: Omit<CollapsedPopoverTreeProps, "items"> & {
  item: StNavItem;
}) {
  const [open, setOpen] = useState(
    () => Boolean(forceOpen) || stNavItemContainsUrl(item, activeUrl),
  );
  const isOpen = Boolean(forceOpen) || open;

  const handleOpenChange = (nextOpen: boolean) => {
    if (forceOpen) return;
    if (nextOpen && !checkAccess(item)) return;
    setOpen(nextOpen);
  };

  return (
    <li>
      <Collapsible open={isOpen} onOpenChange={handleOpenChange}>
        <CollapsibleTrigger
          render={
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md py-2 pr-2 text-sm font-medium text-popover-foreground transition-colors outline-hidden hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              style={{ paddingLeft: 12 + depth * 14 }}
            >
              <StLazyIconRenderer
                icon={item.icon}
                alt=""
                className="h-4 w-4 shrink-0"
              />
              <span className="min-w-0 flex-1 truncate text-left">
                {item.title}
              </span>
              <ChevronRight
                aria-hidden="true"
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                  isOpen && "rotate-90",
                )}
              />
            </button>
          }
        />

        <CollapsibleContent className={collapsiblePanelClass}>
          <CollapsedPopoverTree
            items={item.items ?? []}
            depth={depth + 1}
            forceOpen={forceOpen}
            onItemClick={onItemClick}
            checkAccess={checkAccess}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            activeUrl={activeUrl}
            onNavigate={onNavigate}
          />
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

function CollapsedPopoverTree({
  items,
  depth,
  forceOpen,
  onItemClick,
  checkAccess,
  isFavorite,
  onToggleFavorite,
  activeUrl,
  onNavigate,
}: CollapsedPopoverTreeProps) {
  return (
    <ul className="flex flex-col">
      {items.map((item, index) =>
        item.items?.length ? (
          <PopoverBranch
            key={`${depth}-${index}-${item.title}`}
            item={item}
            depth={depth}
            forceOpen={forceOpen}
            onItemClick={onItemClick}
            checkAccess={checkAccess}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            activeUrl={activeUrl}
            onNavigate={onNavigate}
          />
        ) : (
          <PopoverLeaf
            key={`${depth}-${index}-${item.title}`}
            item={item}
            depth={depth}
            onItemClick={onItemClick}
            checkAccess={checkAccess}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavorite}
            activeUrl={activeUrl}
            onNavigate={onNavigate}
          />
        ),
      )}
    </ul>
  );
}

const PopoverDropdown = ({
  item,
  onItemClick,
  checkAccess,
  open,
  onOpenChange,
  isFavorite = () => false,
  onToggleFavorite,
  forceOpen,
  activeUrl,
}: ItemProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  forceOpen?: boolean;
  activeUrl?: string;
}) => {
  const containsActive = stNavItemContainsUrl(item, activeUrl);
  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && !checkAccess(item)) return;
    onOpenChange(nextOpen);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            type="button"
            data-has-active={containsActive ? "" : undefined}
            className="relative flex h-auto min-h-14 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-md px-1 py-2 transition-colors outline-hidden hover:bg-sidebar-accent focus-visible:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring data-has-active:bg-sidebar-accent data-has-active:font-medium"
          >
            <StLazyIconRenderer
              icon={item.icon}
              alt=""
              className="h-4 w-4 shrink-0"
            />
            <span className="flex w-full items-center justify-center gap-0.5 wrap-break-word px-4 text-center text-[10px] leading-tight">
              {item.title}
              <ChevronRight
                aria-hidden="true"
                className="absolute right-1 h-3 w-3 shrink-0"
              />
            </span>
          </button>
        }
      />

      <PopoverContent
        side="right"
        align="start"
        aria-label={item.title}
        className="sidebar-scrollbar max-h-96 w-auto overflow-auto p-1"
        sideOffset={8}
      >
        <CollapsedPopoverTree
          items={item.items ?? []}
          depth={0}
          forceOpen={forceOpen}
          onItemClick={onItemClick}
          checkAccess={checkAccess}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          activeUrl={activeUrl}
          onNavigate={() => onOpenChange(false)}
        />
      </PopoverContent>
    </Popover>
  );
};

export const StNavGroup = ({
  id,
  title,
  items,
  isCollapsed,
  open,
  onOpenChange,
  onItemClick,
  canAccessItem,
  onAccessDenied,
  favoriteUrls = [],
  onToggleFavorite,
  searchActive = false,
  activeUrl,
}: StNavGroupProps) => {
  const [openPopoverKey, setOpenPopoverKey] = useState<string | null>(null);
  const panelId = `${useId()}-navgroup`;

  if (!items?.length) return null;

  const groupTitle = title;
  const groupOpen = searchActive || isCollapsed || open;
  const isFavorite = (url?: string) =>
    Boolean(url) && favoriteUrls.includes(url ?? "");

  const checkAccess = (item: StNavItem) => {
    if (canAccessItem?.(item) !== false) return true;

    onAccessDenied?.(item);
    return false;
  };

  const renderItem = (item: StNavItem, index: number) => {
    const itemKey = `${id}-${index}-${item.title}`;

    if (isCollapsed) {
      if (item.items?.length) {
        return (
          <SidebarMenuItem key={itemKey}>
            <PopoverDropdown
              item={item}
              onItemClick={onItemClick}
              checkAccess={checkAccess}
              open={openPopoverKey === itemKey}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
              forceOpen={searchActive}
              activeUrl={activeUrl}
              onOpenChange={(nextOpen) =>
                setOpenPopoverKey((currentOpenKey) => {
                  if (nextOpen) return itemKey;
                  return currentOpenKey === itemKey ? null : currentOpenKey;
                })
              }
            />
          </SidebarMenuItem>
        );
      }

      return (
        <NavLeafItem
          key={itemKey}
          item={item}
          depth={0}
          isCollapsed
          onItemClick={onItemClick}
          checkAccess={checkAccess}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavorite}
          activeUrl={activeUrl}
        />
      );
    }

    return (
      <NavTreeNode
        key={itemKey}
        item={item}
        depth={0}
        path={itemKey}
        isCollapsed={false}
        forceOpen={searchActive}
        onItemClick={onItemClick}
        checkAccess={checkAccess}
        isFavorite={isFavorite}
        onToggleFavorite={onToggleFavorite}
        activeUrl={activeUrl}
      />
    );
  };

  return (
    <>
      <SidebarGroup data-slot="st-nav-group">
        <Collapsible
          open={groupOpen}
          onOpenChange={(nextOpen) => {
            if (searchActive) return;
            onOpenChange(nextOpen);
          }}
        >
          {!isCollapsed && (
            <Tooltip>
              <TooltipTrigger
                render={
                  // aria-expanded/aria-controls vêm do CollapsibleTrigger.
                  <CollapsibleTrigger
                    render={
                      <button
                        type="button"
                        className="flex h-8 w-full items-center gap-1 rounded-md px-2 text-sm font-semibold tracking-wide uppercase outline-hidden hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                      >
                        <span className="min-w-0 flex-1 truncate text-left text-primary">
                          {groupTitle}
                        </span>
                        <ChevronRight
                          aria-hidden="true"
                          className={cn(
                            "h-4 w-4 shrink-0 text-primary transition-transform duration-200 motion-reduce:transition-none",
                            groupOpen && "rotate-90",
                          )}
                        />
                      </button>
                    }
                  />
                }
              />
              <TooltipContent side="right">{groupTitle}</TooltipContent>
            </Tooltip>
          )}

          <CollapsibleContent id={panelId} className={collapsiblePanelClass}>
            <SidebarMenu aria-label={groupTitle}>
              {items.map(renderItem)}
            </SidebarMenu>
          </CollapsibleContent>
        </Collapsible>
      </SidebarGroup>
      <Separator className="my-1 mx-2 w-auto! opacity-60" />
    </>
  );
};
