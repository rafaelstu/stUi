import * as React from "react";
import { forwardRef } from "react";
import { cn } from "cn";
import {
  FloatingFieldMessages,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
} from "./floating-field";
import { RequiredLabel } from "./required-label";

export type FloatingLabelFieldsetProps =
  React.ComponentPropsWithoutRef<"fieldset"> &
    FloatingFieldMessageProps & {
      /** Título do grupo, renderizado como <legend> entalhado na borda. */
      label?: React.ReactNode;
      labelClassName?: string;
      /**
       * Exibe o asterisco na legenda e anuncia "(obrigatório)" a leitores de
       * tela. Marque também os controles internos com `required`.
       */
      required?: boolean;
    };

/**
 * Agrupador compacto de campos no estilo dos floating labels.
 *
 * É um <fieldset> com cara de card outline: borda, legenda entalhada e
 * espaçamento reduzido. O layout dos campos internos é responsabilidade
 * do consumidor — útil para blocos como "Identificadores do grupo".
 *
 * `helperText`/`error` ficam abaixo dos campos e são ligados ao grupo via
 * `aria-describedby` (anunciados ao entrar no grupo). `aria-invalid` não é
 * válido em `role="group"`, por isso o estado inválido é só visual + texto.
 */
const FloatingLabelFieldset = forwardRef<
  HTMLFieldSetElement,
  FloatingLabelFieldsetProps
>(
  (
    {
      id,
      label,
      labelClassName,
      className,
      children,
      required = false,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const a11y = useFloatingFieldA11y({
      id,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
    });

    return (
      <fieldset
        ref={ref}
        id={id}
        aria-describedby={a11y.describedBy}
        data-invalid={a11y.invalid ? true : undefined}
        className={cn(
          "group min-w-0 rounded-md border border-input bg-transparent",
          "p-2 transition-all duration-200 motion-reduce:transition-none",
          "focus-within:border-primary",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "data-[invalid=true]:border-destructive",
          className,
        )}
        {...props}
      >
        {label ? (
          <legend
            className={cn(
              "px-1 text-xs leading-none text-muted-foreground",
              "transition-colors duration-200 group-focus-within:text-primary",
              "group-data-[invalid=true]:text-destructive",
              labelClassName,
            )}
          >
            {required ? (
              <RequiredLabel srText="obrigatório">{label}</RequiredLabel>
            ) : (
              label
            )}
          </legend>
        ) : null}
        {children}
        {a11y.showMessages ? (
          <FloatingFieldMessages {...a11y.messages} className="mt-1" />
        ) : null}
      </fieldset>
    );
  },
);
FloatingLabelFieldset.displayName = "FloatingLabelFieldset";

export { FloatingLabelFieldset };
