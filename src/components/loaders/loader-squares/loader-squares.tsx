import { cn } from "cn";
import "./loader-squares.css";

export type StLoaderSquaresVariant = "squares" | "square-snake";

export interface StLoaderSquaresProps {
  /** `"squares"` (quadrados girando) ou `"square-snake"` (cobrinha). Padrão = "squares". */
  variant?: StLoaderSquaresVariant;
  /** Padrão = "md". */
  size?: "sm" | "md";
  className?: string;
  /** Texto anunciado pelo `role="status"`. `null`/`""` torna o loader decorativo. */
  label?: string | null;
  /** Esconde o loader da árvore de acessibilidade (outro elemento já anuncia o carregamento). */
  decorative?: boolean;
}

const SQUARES = [1, 2, 3, 4, 5] as const;

export const StLoaderSquares = ({
  variant = "squares",
  size = "md",
  className,
  label = "Carregando...",
  decorative = false,
}: StLoaderSquaresProps) => {
  const isDecorative = decorative || !label;

  return (
    <div
      data-slot="st-loader-squares"
      data-variant={variant}
      data-size={size}
      // Sem `aria-busy`: num live region (`role="status"`) ele faz leitores
      // de tela adiarem o anúncio até "terminar" — o que nunca acontece.
      role={isDecorative ? undefined : "status"}
      aria-label={isDecorative ? undefined : label}
      aria-hidden={isDecorative || undefined}
      className={cn("st-loader-squares", className)}
    >
      {SQUARES.map((square) => (
        <span key={square} className="st-loader-square" aria-hidden="true" />
      ))}
      {/* Texto para leitores de tela; fica por último para não deslocar os
          seletores `:nth-child` dos quadrados no CSS. */}
      {isDecorative ? null : <span className="sr-only">{label}</span>}
    </div>
  );
};
