import { memo, isValidElement } from "react";
import type { ReactNode, MouseEventHandler, KeyboardEvent } from "react";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "cn";

export interface StCardProps {
  header?: ReactNode;
  content?: ReactNode;
  footer?: ReactNode;
  headerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;
  className?: string;
  /**
   * Ícone do card: URL de imagem (`.png`, `.svg`, `data:image/...`), classes
   * de fonte de ícones (ex.: `"fa-solid fa-user"`) ou um ReactNode.
   */
  icon?: string | ReactNode;
  iconClassName?: string;
  /**
   * Texto alternativo quando `icon` é uma URL de imagem. Padrão = `""`
   * (decorativo — o conteúdo do card já transmite o significado).
   */
  iconAlt?: string;
  loading?: boolean;
  loader?: ReactNode;
  bgColorClass?: string;
  textColorClass?: string;
  gutter?: string;
  roundedClass?: string;
  shadowClass?: string;
  hoverClass?: string;
  cursorPointer?: boolean;
  /**
   * Torna o card clicável: ganha `role="button"`, entra na ordem de Tab e
   * responde a Enter/Espaço. Evite colocar botões/links dentro de um card
   * clicável (elementos interativos aninhados).
   */
  onClick?: MouseEventHandler<HTMLDivElement>;
  edgeIcon?: boolean;
  /** Nome acessível do card (útil quando é clicável). */
  ariaLabel?: string;
  /** `id`(s) do elemento que rotula o card (alternativa a `ariaLabel`). */
  ariaLabelledBy?: string;
  /** Desabilita o clique/teclado de um card clicável. */
  disabled?: boolean;
}

const IMAGE_SOURCE =
  /^(data:image\/|blob:)|\.(png|jpe?g|gif|svg|webp|avif|bmp|ico)([?#].*)?$/i;

function StCardIcon({
  icon,
  className,
  alt = "",
}: {
  icon: NonNullable<StCardProps["icon"]>;
  className?: string;
  alt?: string;
}) {
  const baseClasses = cn("flex items-center justify-center", className);

  if (typeof icon === "string") {
    if (IMAGE_SOURCE.test(icon)) {
      return (
        <div className={baseClasses}>
          <img
            src={icon}
            alt={alt}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-contain"
          />
        </div>
      );
    }

    return (
      <div className={baseClasses}>
        <i className={icon} aria-hidden="true" />
      </div>
    );
  }

  if (isValidElement(icon)) {
    return <div className={baseClasses}>{icon}</div>;
  }

  return null;
}

const MemoStCardIcon = memo(StCardIcon);

export const StCard = ({
  header = null,
  content = null,
  footer = null,
  headerClassName = "",
  contentClassName = "",
  footerClassName = "",
  className = "",
  icon = null,
  iconClassName = "",
  iconAlt = "",
  loading = false,
  loader = <Spinner />,
  bgColorClass = "bg-card",
  textColorClass = "text-card-foreground",
  gutter = "p-0",
  roundedClass = "rounded-2xl",
  shadowClass = "shadow",
  hoverClass = "",
  cursorPointer = false,
  onClick,
  edgeIcon = false,
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
}: StCardProps) => {
  const hasHeader = Boolean(header) || (Boolean(icon) && !edgeIcon);
  const hasFooter = Boolean(footer);
  const clickable = Boolean(onClick);

  const body = (
    <>
      {/* Header */}
      {hasHeader ? (
        <div className={cn("flex items-center justify-between", gutter)}>
          {header ? <div className={headerClassName}>{header}</div> : null}

          {!edgeIcon && icon ? (
            <MemoStCardIcon icon={icon} className={iconClassName} alt={iconAlt} />
          ) : null}
        </div>
      ) : null}

      {/* Content */}
      <div className={cn("flex flex-1 items-center justify-start", gutter)}>
        {loading ? loader : <div className={contentClassName}>{content}</div>}
      </div>

      {/* Footer */}
      {hasFooter ? (
        <div
          className={cn(footerClassName, gutter, "truncate")}
          title={typeof footer === "string" ? footer : undefined}
        >
          {footer}
        </div>
      ) : null}
    </>
  );

  const cardClassName = cn(
    "group flex",
    bgColorClass,
    textColorClass,
    roundedClass,
    shadowClass,
    hoverClass,
    cursorPointer && clickable && !disabled && "cursor-pointer",
    clickable &&
      "outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-disabled:opacity-60",
    className,
  );

  const handleClick: MouseEventHandler<HTMLDivElement> | undefined = clickable
    ? (event) => {
        if (disabled) return;
        onClick?.(event);
      }
    : undefined;

  // Padrão WAI-ARIA de botão: Enter ativa no keydown, Espaço no keyup.
  // `click()` gera um MouseEvent sintético, mantendo a assinatura de `onClick`.
  const handleKeyDown = clickable
    ? (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter") {
          event.preventDefault();
          if (!event.repeat) event.currentTarget.click();
        } else if (event.key === " ") {
          // Evita rolar a página.
          event.preventDefault();
        }
      }
    : undefined;

  const handleKeyUp = clickable
    ? (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === " ") {
          event.preventDefault();
          event.currentTarget.click();
        }
      }
    : undefined;

  const interactiveProps = {
    onClick: handleClick,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    // `aria-label` em `<div>` genérico é proibido: sem clique, um card
    // rotulado vira `group`.
    role: clickable
      ? "button"
      : ariaLabel || ariaLabelledBy
        ? "group"
        : undefined,
    tabIndex: clickable ? (disabled ? -1 : 0) : undefined,
    "aria-disabled": clickable && disabled ? true : undefined,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-busy": loading || undefined,
    "data-clickable": clickable || undefined,
  };

  // Ícone fixo na lateral, centralizado verticalmente via flex
  // (items-center) — sem relative/absolute.
  if (edgeIcon && icon) {
    return (
      <Card
        {...interactiveProps}
        className={cn(cardClassName, "flex-row items-center")}
      >
        <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch">
          {body}
        </div>
        <div className="flex shrink-0 items-center self-center pr-4">
          <MemoStCardIcon icon={icon} className={iconClassName} alt={iconAlt} />
        </div>
      </Card>
    );
  }

  return (
    <Card
      {...interactiveProps}
      className={cn(cardClassName, "flex-col justify-between")}
    >
      {body}
    </Card>
  );
};
