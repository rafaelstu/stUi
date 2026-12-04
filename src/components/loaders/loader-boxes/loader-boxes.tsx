import { cn } from "cn";
import "./loader-boxes.css";

export type StLoaderBoxesSize = "sm" | "md" | "lg";

export interface StLoaderBoxesProps {
  /** Escala da cena 3D. Padrão = "lg". */
  size?: StLoaderBoxesSize;
  className?: string;
  /** Texto anunciado pelo `role="status"`. `null`/`""` torna o loader decorativo. */
  label?: string | null;
  /** Esconde o loader da árvore de acessibilidade (outro elemento já anuncia o carregamento). */
  decorative?: boolean;
}

const BOXES = [0, 1, 2, 3, 4, 5, 6, 7] as const;

export const StLoaderBoxes = ({
  size = "lg",
  className,
  label = "Carregando...",
  decorative = false,
}: StLoaderBoxesProps) => {
  const isDecorative = decorative || !label;

  return (
    <div
      data-slot="st-loader-boxes"
      data-size={size}
      // Sem `aria-busy`: num live region (`role="status"`) ele faz leitores
      // de tela adiarem o anúncio até "terminar" — o que nunca acontece.
      role={isDecorative ? undefined : "status"}
      aria-label={isDecorative ? undefined : label}
      aria-hidden={isDecorative || undefined}
      className={cn("st-loader-boxes", className)}
    >
      <div className="st-loader-boxes__scene" aria-hidden="true">
        <div className="st-loader-boxes__ground">
          <div className="st-loader-boxes__ground-plane" />
        </div>
        <div className="st-loader-boxes__boxes">
          {BOXES.map((box) => (
            <div key={box} data-box={box} className="st-loader-boxes__box">
              <div className="st-loader-boxes__cube" />
            </div>
          ))}
        </div>
      </div>
      {isDecorative ? null : <span className="sr-only">{label}</span>}
    </div>
  );
};
