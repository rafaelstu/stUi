/**
 * Deslocamento horizontal do label flutuante.
 * Iguala o comportamento do FloatingLabelInput: com ícone à esquerda
 * o label começa após o ícone (`inset-s-10`), sem ícone usa `inset-s-2`.
 *
 * Também define a largura reservada para o `max-width` do label: a label é
 * truncada em uma linha, então o limite precisa descontar o deslocamento
 * inicial e a margem direita. Os valores `-float` são divididos por 0.75
 * para compensar o `scale-75` do estado flutuante.
 */
export function getFloatingLabelOffsetClass(hasLeftIcon: boolean): string {
  return hasLeftIcon
    ? "inset-s-10 [--floating-label-reserve:3rem] [--floating-label-reserve-float:4rem]"
    : "inset-s-2";
}

/**
 * Visibilidade do placeholder em campos com label flutuante.
 * Com label em repouso o placeholder fica transparente (o label ocupa o
 * lugar dele) e só aparece quando o campo recebe foco. Com
 * `alwaysFloating` (label sempre elevado, inclusive quando há placeholder)
 * ou sem label, o placeholder fica sempre visível.
 */
export function getFloatingPlaceholderClass(
  hasLabel: boolean,
  alwaysFloating = false,
): string {
  if (!hasLabel || alwaysFloating) return "placeholder:text-muted-foreground";
  return "placeholder:text-transparent group-focus-within:placeholder:text-muted-foreground focus:placeholder:text-muted-foreground";
}

/**
 * Caixa visual padrão dos campos floating (mesma base do Input h-9).
 * Usada por inputs customizados que não renderizam um <input> visível
 * (ex.: file dropzone), para ficar idêntica aos inputs normais.
 */
export const floatingFieldBoxClasses =
  "flex h-9 w-full items-center gap-2 rounded-md border border-input bg-transparent px-3 " +
  "text-sm shadow-sm transition-all duration-200 motion-reduce:transition-none truncate " +
  "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary focus-within:border-primary";

/**
 * Estado inválido (`aria-invalid="true"`) dos controles floating: borda e anel
 * destrutivos. A cor nunca é o único indicador — o erro também tem mensagem
 * textual (ver `FloatingFieldMessages`).
 */
export const floatingInvalidClasses =
  "aria-invalid:border-destructive aria-invalid:focus:border-destructive " +
  "aria-invalid:focus:ring-destructive/40 aria-invalid:focus-visible:ring-destructive/40";

/** Mesmo estado inválido, para contêineres que envolvem o controle real. */
export const floatingInvalidWithinClasses =
  "has-[[aria-invalid=true]]:border-destructive " +
  "has-[[aria-invalid=true]]:focus-within:border-destructive " +
  "has-[[aria-invalid=true]]:focus-within:ring-destructive/40";
