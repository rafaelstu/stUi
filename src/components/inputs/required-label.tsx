import type { ReactNode } from "react";

type RequiredLabelProps = {
  children: ReactNode;
  /**
   * Texto lido apenas por leitores de tela (ex.: `"obrigatório"`).
   * Use quando o controle associado não puder receber `required`/`aria-required`
   * (ex.: `<legend>` de um fieldset). Em inputs, prefira o atributo `required`.
   */
  srText?: string;
};

/**
 * Exibe o conteúdo da label seguido de um asterisco vermelho.
 * O asterisco é puramente visual (`aria-hidden`): a obrigatoriedade deve ser
 * comunicada pelo `required`/`aria-required` do próprio controle.
 */
function RequiredLabel({ children, srText }: RequiredLabelProps) {
  return (
    <>
      {children}{" "}
      <span aria-hidden="true" className="text-red-600 dark:text-red-400">
        *
      </span>
      {srText ? <span className="sr-only"> ({srText})</span> : null}
    </>
  );
}

export type { RequiredLabelProps };
export { RequiredLabel };
