import React from "react";
import { DynamicIcon, iconNames, type IconName } from "lucide-react/dynamic";
import { Loader2, type LucideProps } from "lucide-react";
import { cn } from "cn";

interface IconRendererProps extends Omit<LucideProps, "name" | "ref"> {
  /**
   * Pode ser:
   * - Nome de ícone Lucide: "home", "user", "settings"
   * - Classes FontAwesome: "fa-solid fa-user", "fas fa-envelope"
   * - URL de imagem: "/icons/logo.svg", "https://..."
   * - Um ReactNode diretamente: <CustomIcon />, <FontAwesomeIcon ... />
   */
  icon: React.ReactNode;
  /**
   * Texto alternativo quando `icon` é uma URL de imagem. Padrão = `""`
   * (decorativo). Para ícones Lucide/FontAwesome significativos, passe
   * `aria-label`.
   */
  alt?: string;
}

export type StLazyIconRendererProps = IconRendererProps;

let iconNameSet: ReadonlySet<string> | null = null;

/** Lookup O(1) — `iconNames` tem milhares de entradas. */
const isValidIconName = (name: string): name is IconName => {
  iconNameSet ??= new Set<string>(iconNames);
  return iconNameSet.has(name);
};

// URLs, caminhos e data URIs: vão direto para <img>. Precisa vir antes da
// detecção de FontAwesome — "/icons/sofa-azul.svg" contém "fa-".
const isImageSource = (value: string): boolean =>
  /^(https?:|data:|blob:|\/|\.{1,2}\/)/i.test(value) ||
  /\.(svg|png|jpe?g|gif|webp|avif|bmp|ico)([?#].*)?$/i.test(value);

// Detecta classes comuns do FontAwesome (v4, v5, v6)
const isFontAwesomeClass = (name: string): boolean => {
  return /(^|\s)(fa[srlbdk]?|fa-solid|fa-regular|fa-brands|fa-light|fa-thin|fa-duotone|fa-[a-z0-9-]+)(\s|$)/.test(
    name,
  );
};

export const StLazyIconRenderer = ({
  icon,
  alt = "",
  className,
  size = 16,
  strokeWidth,
  nonScalingStroke,
  color,
  style,
  ...rest
}: IconRendererProps) => {
  if (!icon) return null;

  // 1. Se já for um React Node / Componente JSX passado diretamente
  if (React.isValidElement(icon)) {
    return icon;
  }

  // Se não for string a partir daqui, não temos como inferir
  if (typeof icon !== "string") {
    return null;
  }

  const ariaLabel = rest["aria-label"];

  // 2. Se for um ícone válido da Lucide
  if (!isImageSource(icon) && isValidIconName(icon)) {
    return (
      <DynamicIcon
        name={icon}
        size={size}
        color={color}
        strokeWidth={strokeWidth}
        nonScalingStroke={nonScalingStroke}
        className={className}
        style={style}
        fallback={() => (
          <Loader2
            size={size}
            aria-hidden="true"
            className={cn(
              "animate-spin motion-reduce:animate-none",
              className,
            )}
          />
        )}
        {...rest}
      />
    );
  }

  // 3. Se for FontAwesome (via classes CSS como "fa-solid fa-user")
  if (!isImageSource(icon) && isFontAwesomeClass(icon)) {
    const formattedSize = typeof size === "number" ? `${size}px` : size;
    return (
      <span
        data-slot="st-lazy-icon"
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : "true"}
        className={cn(
          "inline-flex items-center justify-center shrink-0",
          className,
        )}
        style={{
          width: formattedSize,
          height: formattedSize,
          fontSize: formattedSize,
          color,
          ...style,
        }}
      >
        <i className={cn(icon, "leading-none")} aria-hidden="true" />
      </span>
    );
  }

  // 4. Fallback: Se não for Lucide nem FontAwesome, renderiza como <img>
  return (
    <img
      src={icon}
      draggable={false}
      width={typeof size === "number" ? size : undefined}
      height={typeof size === "number" ? size : undefined}
      style={style}
      className={cn("dark:invert object-contain shrink-0", className)}
      {...(rest as unknown as React.ComponentProps<"img">)}
      alt={ariaLabel ?? alt}
    />
  );
};
