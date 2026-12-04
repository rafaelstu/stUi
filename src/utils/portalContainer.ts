/**
 * Containers modais (Dialog, AlertDialog, Sheet/Drawer) onde os popups dos
 * campos precisam ser renderizados para manter stacking e focus trap.
 */
export const PORTAL_CONTAINER_SELECTOR =
  // `.dark` fora do <html>: tema escuro aplicado só a um trecho da página — o
  // popup precisa nascer dentro dele para herdar as variáveis de cor.
  '[role="dialog"], [role="alertdialog"], .dark:not(html)';

/**
 * Container do portal para um campo: o dialog/sheet mais próximo que contém
 * `element`, ou `undefined` (= body) quando o campo não está dentro de um.
 */
export function findPortalContainer(
  element: Element | null | undefined,
): HTMLElement | undefined {
  return element?.closest<HTMLElement>(PORTAL_CONTAINER_SELECTOR) ?? undefined;
}
