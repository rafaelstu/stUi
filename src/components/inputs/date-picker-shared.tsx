import type { ReactNode } from "react";
import { cn } from "cn";

// Componentes internos compartilhados pelos campos de data/hora (não entram
// no barrel). Hooks e funções ficam em `date-picker-utils.ts`.

type FieldMessageProps = {
  id: string;
  children?: ReactNode;
  className?: string;
};

/**
 * Mensagem de erro/validação abaixo do campo. Fica sempre montada (vazia
 * quando não há erro) para que a região `aria-live` anuncie a mudança.
 */
export function FieldErrorMessage({ id, children, className }: FieldMessageProps) {
  return (
    <p
      id={id}
      aria-live="polite"
      className={cn(
        "text-xs text-destructive [&:not(:empty)]:mt-1",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Texto apenas para leitores de tela (dica de formato, resumo da seleção...). */
export function SrOnly({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <span id={id} className="sr-only">
      {children}
    </span>
  );
}
