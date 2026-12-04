import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { House, Search, SearchX, X } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  useSidebar,
  type SidebarContextProps,
  type SidebarProps,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { cn } from "cn";
import {
  StNavGroup,
  type StNavGroupData,
  type StNavItem,
} from "./st-nav-group";
import { StLazyIconRenderer } from "./st-lazy-icon-renderer";
import {
  countStNavLeaves,
  filterStNavGroups,
  findStNavItemsByUrls,
} from "./st-nav-search";

type SidebarSlotProps = Omit<React.ComponentProps<"div">, "children">;

export interface StSidebarSlotProps {
  root?: Omit<SidebarProps, "children">;
  brandHeader?: SidebarSlotProps;
  search?: SidebarSlotProps;
  content?: SidebarSlotProps;
  footer?: SidebarSlotProps;
}

export interface StSidebarProps {
  /** Estado de abertura dos grupos (`{ [group.id]: boolean }`). Omitido, fica interno. */
  openGroups?: Record<string, boolean>;
  setOpenGroups?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  /** URLs favoritadas, na ordem em que aparecem no grupo "Favoritos". */
  favorites?: string[];
  /** Alterna o favorito da URL. Sem ele, os botões de favorito não aparecem. */
  onClickFavorite?: (url: string) => void;
  /** Contexto da sidebar (`useStSidebar()`). Omitido, é lido do provider. */
  sidebarContext?: SidebarContextProps;
  slotProps?: StSidebarSlotProps;
  data: StNavGroupData[];
  navFooter?: React.ReactNode;
  navHeader?: React.ReactNode;
  /**
   * Chamado ao ativar um item (incluindo "Início"). Quando informado, a
   * navegação nativa do link é cancelada. Ctrl/⌘ + clique continua abrindo
   * em nova aba.
   */
  onItemClick?: (item: StNavItem) => void;
  /** URL da página atual: recebe `aria-current="page"` e destaque. */
  activeUrl?: string;
  /** Nome acessível do landmark `<nav>`. Padrão: "Menu principal". */
  navLabel?: string;
  /**
   * Item fixo no topo do menu. Padrão: "Início" (`/`). `false` oculta.
   */
  homeItem?: StNavItem | false;
  /** Exibe o campo de busca. Padrão: `true`. */
  showSearch?: boolean;
  /** Placeholder do campo de busca. */
  searchPlaceholder?: string;
  /**
   * Atalho global Ctrl/⌘+K para focar a busca. Padrão: `true`. Desligue
   * quando houver mais de uma sidebar na página.
   */
  searchShortcut?: boolean;
  /** Chamado (com debounce) quando a consulta efetiva da busca muda. */
  onSearchChange?: (query: string) => void;
  /** Mostra um grupo "Favoritos" no topo com os itens de `favorites`. */
  showFavoritesGroup?: boolean;
  /** Título do grupo de favoritos. Padrão: "Favoritos". */
  favoritesTitle?: string;
  /** Mostra esqueletos no lugar dos grupos (carregando o menu). */
  loading?: boolean;
  /** Quantidade de linhas do esqueleto. Padrão: 6. */
  skeletonCount?: number;
}

const SEARCH_DEBOUNCE_MS = 250;
const FAVORITES_GROUP_ID = "st-favoritos";
const DEFAULT_HOME_ITEM: StNavItem = { title: "Início", url: "/", icon: "house" };

const preventSidebarDrag: React.DragEventHandler<HTMLDivElement> = (event) => {
  event.preventDefault();
};

const pluralItems = (count: number) =>
  count === 1 ? "1 item encontrado" : `${count} itens encontrados`;

export const StSidebar = ({
  openGroups: openGroupsProp,
  setOpenGroups: setOpenGroupsProp,
  favorites = [],
  onClickFavorite,
  slotProps = {},
  sidebarContext: sidebarContextProp,
  data,
  navFooter,
  navHeader,
  onItemClick,
  activeUrl,
  navLabel = "Menu principal",
  homeItem = DEFAULT_HOME_ITEM,
  showSearch = true,
  searchPlaceholder = "Buscar no menu...",
  searchShortcut = true,
  onSearchChange,
  showFavoritesGroup = false,
  favoritesTitle = "Favoritos",
  loading = false,
  skeletonCount = 6,
}: StSidebarProps) => {
  const contextFromProvider = useSidebar();
  const sidebarContext = sidebarContextProp ?? contextFromProvider;
  const { state, setOpen, isMobile, openMobile, setOpenMobile } =
    sidebarContext;

  const [internalOpenGroups, setInternalOpenGroups] = useState<
    Record<string, boolean>
  >({});
  const openGroups = openGroupsProp ?? internalOpenGroups;
  const setOpenGroups = setOpenGroupsProp ?? setInternalOpenGroups;

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingFocusRef = useRef(false);
  const baseId = useId();
  const navId = `${baseId}-nav`;
  const searchId = `${baseId}-search`;

  const isCollapsed = !isMobile && state === "collapsed";
  useEffect(() => {
    const timeout = setTimeout(
      () => setDebouncedQuery(searchQuery),
      searchQuery.trim() ? SEARCH_DEBOUNCE_MS : 0,
    );
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  });
  const lastReportedQuery = useRef("");
  useEffect(() => {
    if (lastReportedQuery.current === debouncedQuery) return;
    lastReportedQuery.current = debouncedQuery;
    onSearchChangeRef.current?.(debouncedQuery);
  }, [debouncedQuery]);

  const isSearching = showSearch && debouncedQuery.trim().length > 0;

  const filteredData = useMemo(
    () => (isSearching ? filterStNavGroups(data, debouncedQuery) : data),
    [data, debouncedQuery, isSearching],
  );

  const favoriteItems = useMemo(
    () =>
      showFavoritesGroup
        ? findStNavItemsByUrls(data, favorites).map((item) => ({
            ...item,
            items: undefined,
          }))
        : [],
    [data, favorites, showFavoritesGroup],
  );

  // Durante a busca o grupo de favoritos sai: os resultados já aparecem nos
  // grupos de origem e a contagem anunciada fica correta.
  const visibleGroups = useMemo<StNavGroupData[]>(
    () =>
      !isSearching && favoriteItems.length > 0
        ? [
            { id: FAVORITES_GROUP_ID, title: favoritesTitle, items: favoriteItems },
            ...filteredData,
          ]
        : filteredData,
    [favoriteItems, favoritesTitle, filteredData, isSearching],
  );

  const resultCount = useMemo(
    () => (isSearching ? countStNavLeaves(filteredData) : 0),
    [filteredData, isSearching],
  );
  const trimmedQuery = debouncedQuery.trim();
  const statusMessage = !isSearching
    ? ""
    : resultCount === 0
      ? `Nenhum item encontrado para “${trimmedQuery}”.`
      : `${pluralItems(resultCount)} para “${trimmedQuery}”.`;

  const focusSearchInput = useCallback(() => {
    const input = searchInputRef.current;
    if (!input) return;

    input.focus();
    input.select();
  }, []);

  const requestSearchFocus = useCallback(() => {
    if (isMobile) {
      if (!openMobile) {
        pendingFocusRef.current = true;
        setOpenMobile(true);
        return;
      }

      focusSearchInput();
      return;
    }

    if (state === "collapsed") {
      pendingFocusRef.current = true;
      setOpen(true);
      return;
    }

    focusSearchInput();
  }, [focusSearchInput, isMobile, openMobile, setOpen, setOpenMobile, state]);

  useEffect(() => {
    if (!pendingFocusRef.current) return;

    const ready = isMobile ? openMobile : state === "expanded";
    if (!ready) return;

    pendingFocusRef.current = false;
    focusSearchInput();
  }, [focusSearchInput, isMobile, openMobile, state]);

  useEffect(() => {
    if (!showSearch || !searchShortcut) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !event.defaultPrevented &&
        (event.ctrlKey || event.metaKey) &&
        !event.altKey &&
        event.key?.toLowerCase() === "k"
      ) {
        event.preventDefault();
        requestSearchFocus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [requestSearchFocus, searchShortcut, showSearch]);

  const toggleFavorite = (url?: string) => {
    if (!url || !onClickFavorite) return;
    onClickFavorite(url);
  };

  const handleGroupOpenChange = (groupId: string) => (nextOpen: boolean) => {
    setOpenGroups((prev) => ({ ...prev, [groupId]: nextOpen }));
  };

  const clearSearch = () => {
    setSearchQuery("");
    focusSearchInput();
  };

  const home = homeItem === false ? null : homeItem;
  const homeActive = Boolean(home?.url) && home?.url === activeUrl;
  const shortcutLabel = searchShortcut ? " (Ctrl+K)" : "";

  return (
    <Sidebar collapsible="icon" {...slotProps.root}>
      {navHeader !== undefined ? (
        <SidebarHeader
          {...slotProps.brandHeader}
          className={cn("h-12 shrink-0 flex", slotProps.brandHeader?.className)}
          onDragStart={(event) => {
            slotProps.brandHeader?.onDragStart?.(event);
            preventSidebarDrag(event);
          }}
        >
          {navHeader}
        </SidebarHeader>
      ) : null}

      {showSearch ? (
        <SidebarHeader
          role="search"
          {...slotProps.search}
          className={cn("shrink-0 gap-0 p-2", slotProps.search?.className)}
          onDragStart={(event) => {
            slotProps.search?.onDragStart?.(event);
            preventSidebarDrag(event);
          }}
        >
          {isCollapsed ? (
            <SidebarMenuButton
              type="button"
              tooltip={`Buscar${shortcutLabel}`}
              aria-label={
                isSearching
                  ? `Buscar no menu${shortcutLabel} — busca ativa: “${trimmedQuery}”`
                  : `Buscar no menu${shortcutLabel}`
              }
              aria-keyshortcuts={searchShortcut ? "Control+K Meta+K" : undefined}
              onClick={requestSearchFocus}
              className={cn("justify-center", isSearching && "text-primary")}
            >
              <span className="relative flex items-center justify-center">
                <Search className="h-4 w-4" aria-hidden="true" />
                {isSearching ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-px top-0 h-1.5 w-1.5 rounded-full bg-primary"
                  />
                ) : null}
              </span>
            </SidebarMenuButton>
          ) : (
            <div className="relative py-1">
              <label htmlFor={searchId} className="sr-only">
                Buscar no menu
              </label>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <SidebarInput
                ref={searchInputRef}
                id={searchId}
                type="search"
                autoComplete="off"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;

                  event.preventDefault();
                  if (searchQuery) {
                    // Não deixa o Esc fechar o sheet mobile junto.
                    event.stopPropagation();
                    setSearchQuery("");
                  } else {
                    event.currentTarget.blur();
                  }
                }}
                placeholder={searchPlaceholder}
                aria-controls={navId}
                aria-keyshortcuts={searchShortcut ? "Control+K Meta+K" : undefined}
                className={cn(
                  "h-8 pl-8 [&::-webkit-search-cancel-button]:hidden",
                  searchShortcut || searchQuery ? "pr-14" : "pr-2",
                )}
              />
              <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center">
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label="Limpar busca"
                    className="inline-flex size-6 items-center justify-center rounded text-muted-foreground outline-hidden transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : searchShortcut ? (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none mr-0.5 rounded border bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground"
                  >
                    Ctrl K
                  </kbd>
                ) : null}
              </div>
            </div>
          )}
          {/* Anuncia a contagem de resultados (sempre montado para o aria-live funcionar). */}
          <div role="status" aria-live="polite" className="sr-only">
            {statusMessage}
          </div>
        </SidebarHeader>
      ) : null}

      <Separator className="mx-2 w-auto! opacity-60" />

      <SidebarContent
        {...slotProps.content}
        onDragStart={(event) => {
          slotProps.content?.onDragStart?.(event);
          preventSidebarDrag(event);
        }}
      >
        <nav
          id={navId}
          aria-label={navLabel}
          aria-busy={loading || undefined}
          // No mobile o menu é um sheet: seguir um link fecha o sheet.
          onClickCapture={(event) => {
            if (isMobile && (event.target as Element).closest("a[href]")) {
              setOpenMobile(false);
            }
          }}
          className="flex min-w-0 shrink-0 flex-col"
        >
          {home ? (
            <>
              <SidebarGroup>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={homeActive}
                      tooltip={home.title}
                      className="h-auto min-h-8 py-2"
                      render={
                        <a
                          href={home.url ?? "/"}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          onClick={(e) => {
                            if (
                              e.button !== 0 ||
                              e.metaKey ||
                              e.ctrlKey ||
                              e.shiftKey ||
                              e.altKey ||
                              !onItemClick
                            ) {
                              return;
                            }
                            e.preventDefault();
                            e.stopPropagation();
                            onItemClick(home);
                          }}
                        >
                          <div
                            className={cn(
                              "flex gap-2",
                              isCollapsed
                                ? "flex-col items-center"
                                : "flex-row items-center",
                            )}
                          >
                            {homeItem === DEFAULT_HOME_ITEM ? (
                              <House className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <StLazyIconRenderer
                                icon={home.icon}
                                alt=""
                                className="h-4 w-4 shrink-0"
                              />
                            )}
                            <span
                              className={
                                isCollapsed
                                  ? "text-[10px] text-center"
                                  : "text-left"
                              }
                            >
                              {home.title}
                            </span>
                          </div>
                        </a>
                      }
                    />
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroup>
              <Separator className="my-1 mx-2 w-auto! opacity-60" />
            </>
          ) : null}

          {loading ? (
            <SidebarGroup>
              <span className="sr-only">Carregando menu…</span>
              <SidebarMenu aria-hidden="true">
                {Array.from({ length: skeletonCount }, (_, index) => (
                  <SidebarMenuItem key={index}>
                    <SidebarMenuSkeleton showIcon />
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ) : (
            visibleGroups.map((group) => (
              <StNavGroup
                key={group.id}
                id={group.id}
                title={group.title}
                items={group.items}
                isCollapsed={isCollapsed}
                open={isSearching || (openGroups[group.id] ?? true)}
                onOpenChange={handleGroupOpenChange(group.id)}
                onItemClick={onItemClick}
                canAccessItem={group.canAccessItem}
                onAccessDenied={group.onAccessDenied}
                favoriteUrls={favorites}
                onToggleFavorite={onClickFavorite ? toggleFavorite : undefined}
                searchActive={isSearching}
                activeUrl={activeUrl}
              />
            ))
          )}

          {!loading && isSearching && filteredData.length === 0 ? (
            <div className="mx-2 mt-2 flex flex-col items-center gap-2 rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
              <SearchX className="h-4 w-4" aria-hidden="true" />
              <span>Nenhum item encontrado para “{trimmedQuery}”.</span>
              <button
                type="button"
                onClick={clearSearch}
                className="rounded px-2 py-1 font-medium text-primary underline-offset-2 outline-hidden hover:underline focus-visible:ring-2 focus-visible:ring-sidebar-ring"
              >
                Limpar busca
              </button>
            </div>
          ) : null}
        </nav>
      </SidebarContent>

      {navFooter !== undefined ? (
        <SidebarFooter
          {...slotProps.footer}
          onDragStart={(event) => {
            slotProps.footer?.onDragStart?.(event);
            preventSidebarDrag(event);
          }}
        >
          {navFooter}
        </SidebarFooter>
      ) : null}
    </Sidebar>
  );
};
