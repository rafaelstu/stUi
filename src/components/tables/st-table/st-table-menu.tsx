import * as React from "react";
import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

/**
 * Menu de ações interno do StTable (Base UI Menu): `role="menu"`,
 * navegação por setas, Home/End, digitação para buscar e Esc para fechar,
 * com o foco voltando ao botão que abriu o menu.
 */
type StTableMenuProps = {
  /** Nome acessível do botão que abre o menu. */
  label: string;
  /** Rótulo do grupo exibido no topo do menu. */
  title?: React.ReactNode;
  triggerClassName?: string;
  popupClassName?: string;
  children: React.ReactNode;
};

export function StTableMenu({
  label,
  title,
  triggerClassName,
  popupClassName,
  children,
}: StTableMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-row-action
            className={cn("size-6 shrink-0 text-muted-foreground", triggerClassName)}
            aria-label={label}
            onClick={(event) => event.stopPropagation()}
          />
        }
      >
        <MoreHorizontal className="size-3.5" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="start" sideOffset={4} className="isolate z-50 outline-hidden">
          <Menu.Popup
            data-row-action
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            className={cn(
              "z-50 flex min-w-48 origin-(--transform-origin) flex-col gap-0.5 rounded-lg bg-popover p-1.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
              "motion-safe:duration-100 motion-safe:data-open:animate-in motion-safe:data-open:fade-in-0 motion-safe:data-open:zoom-in-95 motion-safe:data-closed:animate-out motion-safe:data-closed:fade-out-0",
              popupClassName,
            )}
          >
            {title ? (
              <Menu.Group>
                <Menu.GroupLabel className="truncate px-1.5 py-1 text-xs font-medium text-muted-foreground">
                  {title}
                </Menu.GroupLabel>
                {children}
              </Menu.Group>
            ) : (
              children
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

type StTableMenuItemProps = {
  icon?: React.ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
};

export function StTableMenuItem({
  icon,
  disabled,
  destructive,
  onSelect,
  children,
}: StTableMenuItemProps) {
  return (
    <Menu.Item
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex min-h-7 cursor-default items-center gap-2 rounded-md px-1.5 py-1 text-xs outline-hidden select-none",
        "data-highlighted:bg-muted data-highlighted:text-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
        "[&_svg]:size-3.5 [&_svg]:shrink-0",
        destructive && "text-destructive data-highlighted:text-destructive",
      )}
    >
      {icon ? <span aria-hidden="true" className="inline-flex">{icon}</span> : null}
      {children}
    </Menu.Item>
  );
}

export function StTableMenuSeparator() {
  return <Menu.Separator className="my-0.5 h-px bg-border" />;
}
