"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

import { MOBILE_BREAKPOINT, useIsMobile } from "@/hooks/use-mobile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PanelLeftIcon } from "lucide-react";

const DEFAULT_SIDEBAR_COOKIE_NAME = "sidebar_state";
const DEFAULT_SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const DEFAULT_SIDEBAR_WIDTH = "16rem";
const DEFAULT_SIDEBAR_WIDTH_MOBILE = "18rem";
const DEFAULT_SIDEBAR_WIDTH_ICON = "8rem";
const DEFAULT_SIDEBAR_KEYBOARD_SHORTCUT = "b";

export type SidebarLayout = "viewport" | "container";

export type SidebarProps = React.ComponentProps<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  layout?: SidebarLayout;
  /** Título (só para leitores de tela) do painel mobile. Padrão: "Menu de navegação". */
  mobileTitle?: React.ReactNode;
  /** Descrição (só para leitores de tela) do painel mobile. */
  mobileDescription?: React.ReactNode;
};

export type SidebarProviderProps = React.ComponentProps<"div"> & {
  layout?: SidebarLayout;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  width?: string;
  widthMobile?: string;
  widthIcon?: string;
  /**
   * Tecla usada com Ctrl/⌘ para recolher/expandir (padrão: `"b"`).
   * `false` desliga o atalho — útil quando há várias sidebars na mesma página.
   */
  keyboardShortcut?: string | false;
  /** Nome do cookie que guarda o estado. String vazia não grava cookie. */
  cookieName?: string;
  cookieMaxAge?: number;
  /**
   * Força o modo mobile (`true`, painel em sheet) ou desktop (`false`).
   * Omitido, segue a largura da viewport (< 768px = mobile) — ou, com
   * `layout="container"`, a largura do próprio container.
   */
  isMobile?: boolean;
};

export type SidebarContextProps = {
  layout?: SidebarLayout;
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: boolean;
  toggleSidebar: () => void;
  widthMobile: string;
  /** Id do painel da sidebar (usado em `aria-controls` do gatilho). */
  sidebarId?: string;
  /** `false` quando o modo mobile/desktop foi forçado via `isMobile`. */
  responsive?: boolean;
  /** Atalho de teclado ativo (para `aria-keyshortcuts`), ou `false`. */
  keyboardShortcut?: string | false;
  /** Wrapper do provider no layout container (onde o sheet mobile abre). */
  containerElement?: HTMLElement | null;
};

/** Mobile pela largura do elemento (layout container), não da viewport. */
function useElementIsMobile(element: HTMLElement | null) {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) =>
      setIsMobile(entry.contentRect.width < MOBILE_BREAKPOINT),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);
  return isMobile;
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error(
      "useStSidebar must be used within a StSidebarProvider.",
    );
  }

  return context;
}

function SidebarProvider({
  layout = "viewport",
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  width = DEFAULT_SIDEBAR_WIDTH,
  widthMobile = DEFAULT_SIDEBAR_WIDTH_MOBILE,
  widthIcon = DEFAULT_SIDEBAR_WIDTH_ICON,
  keyboardShortcut = DEFAULT_SIDEBAR_KEYBOARD_SHORTCUT,
  cookieName = DEFAULT_SIDEBAR_COOKIE_NAME,
  cookieMaxAge = DEFAULT_SIDEBAR_COOKIE_MAX_AGE,
  isMobile: isMobileProp,
  className,
  style,
  children,
  ref,
  ...props
}: SidebarProviderProps) {
  const [wrapperElement, setWrapperElement] =
    React.useState<HTMLDivElement | null>(null);
  const wrapperRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      setWrapperElement(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const viewportIsMobile = useIsMobile();
  const containerIsMobile = useElementIsMobile(
    layout === "container" ? wrapperElement : null,
  );
  const isMobile =
    isMobileProp ??
    (layout === "container" ? containerIsMobile : viewportIsMobile);
  const responsive = isMobileProp === undefined;
  const sidebarId = React.useId();
  const [openMobile, setOpenMobile] = React.useState(false);

  // This is the internal state of the sidebar.
  // We use openProp and setOpenProp for control from outside the component.
  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }

      // Guarda o estado em cookie (lido pelo app, se quiser restaurar).
      if (cookieName) {
        document.cookie = `${cookieName}=${openState}; path=/; max-age=${cookieMaxAge}`;
      }
    },
    [cookieMaxAge, cookieName, setOpenProp, open],
  );

  // Helper to toggle the sidebar.
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open) => !open) : setOpen((open) => !open);
  }, [isMobile, setOpen, setOpenMobile]);

  // Atalho Ctrl/⌘ + tecla para recolher/expandir.
  React.useEffect(() => {
    if (!keyboardShortcut) return;
    const shortcut = keyboardShortcut.toLowerCase();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key?.toLowerCase() !== shortcut
      ) {
        return;
      }
      // Não interfere em editores ricos (Ctrl+B = negrito).
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable) return;
      event.preventDefault();
      toggleSidebar();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardShortcut, toggleSidebar]);

  // We add a state so that we can do data-state="expanded" or "collapsed".
  // This makes it easier to style the sidebar with Tailwind classes.
  const state = open ? "expanded" : "collapsed";

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      layout,
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      widthMobile,
      sidebarId,
      responsive,
      keyboardShortcut,
      containerElement: wrapperElement,
    }),
    [
      layout,
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
      widthMobile,
      sidebarId,
      responsive,
      keyboardShortcut,
      wrapperElement,
    ],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <div
        ref={wrapperRef}
        data-slot="sidebar-wrapper"
        data-layout={layout}
        style={
          {
            "--sidebar-width": width,
            "--sidebar-width-icon": widthIcon,
            ...style,
          } as React.CSSProperties
        }
        className={cn(
          "group/sidebar-wrapper flex w-full has-data-[variant=inset]:bg-sidebar",
          // relative: o sheet mobile do layout container abre dentro do wrapper.
          layout === "container" ? "relative h-full min-h-0 min-w-0" : "min-h-svh",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

/**
 * Recolhida em modo offcanvas, a sidebar sai da tela: os filhos ficam
 * `visibility: hidden` (fora do Tab e da árvore de acessibilidade), menos o
 * `SidebarRail`, que continua clicável para reabrir.
 */
const offcanvasHiddenClass =
  "[&>*:not([data-slot=sidebar-rail])]:invisible";

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  layout: layoutProp,
  className,
  style,
  children,
  dir,
  mobileTitle = "Menu de navegação",
  mobileDescription = "Menu lateral com os links de navegação.",
  ...props
}: SidebarProps) {
  const {
    isMobile,
    state,
    openMobile,
    setOpenMobile,
    widthMobile,
    layout: contextLayout,
    sidebarId,
    responsive = true,
    containerElement,
  } = useSidebar();
  const layout = layoutProp ?? contextLayout ?? "viewport";

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        data-layout={layout}
        style={style}
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
          layout === "container" &&
            "min-h-0 min-w-0 max-h-full shrink-0 overflow-hidden",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className={cn(
            "w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground [&>button]:hidden",
            className,
          )}
          style={
            {
              "--sidebar-width": widthMobile,
              ...style,
            } as React.CSSProperties
          }
          side={side}
          container={layout === "container" ? containerElement : undefined}
          {...props}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{mobileTitle}</SheetTitle>
            <SheetDescription>{mobileDescription}</SheetDescription>
          </SheetHeader>
          <div
            id={sidebarId}
            data-slot="sidebar-inner"
            className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden"
          >
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  if (layout === "container") {
    return (
      <div
        data-slot="sidebar"
        data-layout={layout}
        data-state={state}
        data-collapsible={state === "collapsed" ? collapsible : ""}
        data-variant={variant}
        data-side={side}
        dir={dir}
        style={style}
        className={cn(
          "group peer relative h-full min-h-0 min-w-0 max-h-full w-(--sidebar-width) shrink-0 text-sidebar-foreground transition-[width,padding] duration-200 ease-linear motion-reduce:transition-none",
          // isMobile já vem da largura do container, então aqui é sempre desktop.
          "flex",
          variant === "floating" || variant === "inset"
            ? "p-2"
            : state !== "collapsed" || collapsible !== "offcanvas"
              ? "data-[side=left]:border-r data-[side=right]:border-l"
              : undefined,
          state === "collapsed" &&
            collapsible === "icon" &&
            (variant === "sidebar"
              ? "w-(--sidebar-width-icon)"
              : "w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"),
          state === "collapsed" &&
            collapsible === "offcanvas" &&
            "w-0 overflow-hidden border-0 p-0",
          className,
        )}
        {...props}
      >
        <div
          id={sidebarId}
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className={cn(
            "flex size-full min-h-0 min-w-0 flex-col overflow-hidden bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border",
            state === "collapsed" && collapsible === "offcanvas" && offcanvasHiddenClass,
          )}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group peer text-sidebar-foreground",
        responsive ? "hidden md:block" : "block",
      )}
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* This is what handles the sidebar gap on desktop */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear motion-reduce:transition-none",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        style={style}
        className={cn(
          "fixed inset-y-0 z-10 h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear motion-reduce:transition-none data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          responsive ? "hidden md:flex" : "flex",
          // Adjust the padding for floating and inset variants.
          variant === "floating" || variant === "inset"
            ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
          className,
        )}
        {...props}
      >
        <div
          id={sidebarId}
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className={cn(
            "flex size-full min-h-0 min-w-0 flex-col overflow-hidden bg-sidebar group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:shadow-sm group-data-[variant=floating]:ring-1 group-data-[variant=floating]:ring-sidebar-border",
            state === "collapsed" && collapsible === "offcanvas" && offcanvasHiddenClass,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Converte `"b"` em `"Control+B Meta+B"` para `aria-keyshortcuts`. */
function toAriaKeyShortcuts(key: string | false | undefined) {
  if (!key) return undefined;
  const upper = key.length === 1 ? key.toUpperCase() : key;
  return `Control+${upper} Meta+${upper}`;
}

/**
 * Botão que recolhe/expande a sidebar (ou abre o sheet no mobile).
 * Nome acessível padrão: "Alternar menu lateral"; o estado vai em
 * `aria-expanded` e o painel controlado em `aria-controls`.
 */
function SidebarTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof Button>) {
  const {
    toggleSidebar,
    isMobile,
    open,
    openMobile,
    sidebarId,
    keyboardShortcut,
  } = useSidebar();
  const expanded = isMobile ? openMobile : open;

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-expanded={expanded}
      // No mobile o painel só existe com o sheet aberto.
      aria-controls={!isMobile || openMobile ? sidebarId : undefined}
      aria-keyshortcuts={toAriaKeyShortcuts(keyboardShortcut)}
      className={cn(className)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeftIcon aria-hidden="true" />
      <span className="sr-only">Alternar menu lateral</span>
    </Button>
  );
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Alternar menu lateral"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Alternar menu lateral"
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear motion-reduce:transition-none group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Área de conteúdo ao lado da sidebar. Renderiza `<main>` no layout
 * `viewport` e `<div>` no layout `container` (a sidebar está embutida numa
 * página que já tem o seu `<main>`). Use `as` para escolher.
 */
function SidebarInset({
  className,
  as,
  ...props
}: React.ComponentProps<"main"> & { as?: "main" | "div" | "section" }) {
  const layout = React.useContext(SidebarContext)?.layout;
  // O cast evita a incompatibilidade de `ref` entre <main> e <div>.
  const Comp = (as ?? (layout === "container" ? "div" : "main")) as "main";
  return (
    <Comp
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-h-0 w-full min-w-0 flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("h-8 w-full bg-background shadow-none", className)}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex min-w-0 shrink-0 flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex min-w-0 shrink-0 flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 w-auto! bg-sidebar-border", className)}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "sidebar-scrollbar flex min-h-0 min-w-0 flex-1 flex-col gap-0 overflow-auto",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div"> & React.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-[margin,opacity] duration-200 ease-linear motion-reduce:transition-none group-data-[collapsible=icon]:mx-2 group-data-[collapsible=icon]:my-2 group-data-[collapsible=icon]:h-px group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:rounded-none group-data-[collapsible=icon]:bg-sidebar-border group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:text-[0px] group-data-[collapsible=icon]:[&>*]:hidden focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label",
    },
  });
}

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & React.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform group-data-[collapsible=icon]:hidden after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action",
    },
  });
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0", className)}
      {...props}
    />
  );
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm ring-sidebar-ring outline-hidden transition-[width,height,padding] motion-reduce:transition-none group-has-data-[sidebar=menu-action]/menu-item:pr-8 group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-open:hover:bg-sidebar-accent data-open:hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline:
          "bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]",
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean;
    tooltip?: string | React.ComponentProps<typeof TooltipContent>;
  } & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, state } = useSidebar();
  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
        // Item ativo = página atual (pode ser sobrescrito via props).
        "aria-current": isActive ? "page" : undefined,
      },
      props,
    ),
    render: !tooltip ? render : <TooltipTrigger render={render} />,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: isActive,
    },
  });

  if (!tooltip) {
    return comp;
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    };
  }

  return (
    <Tooltip>
      {comp}
      <TooltipContent
        side="right"
        align="center"
        hidden={state !== "collapsed" || isMobile}
        {...tooltip}
      />
    </Tooltip>
  );
}

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    showOnHover?: boolean;
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0",
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action",
    },
  });
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none group-data-[collapsible=icon]:hidden peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 peer-data-active/menu-button:text-sidebar-accent-foreground",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean;
}) {
  // Random width between 50 to 90%.
  const [width] = React.useState(() => {
    return `${Math.floor(Math.random() * 40) + 50}%`;
  });

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 rounded-md px-2", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-md"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={
          {
            "--skeleton-width": width,
          } as React.CSSProperties
        }
      />
    </div>
  );
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5 group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    size?: "sm" | "md";
    isActive?: boolean;
  }) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        "aria-current": isActive ? "page" : undefined,
        className: cn(
          "flex h-7 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-sidebar-foreground ring-sidebar-ring outline-hidden group-data-[collapsible=icon]:hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[size=md]:text-sm data-[size=sm]:text-xs data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  });
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
