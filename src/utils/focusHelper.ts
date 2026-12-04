import { PORTAL_CONTAINER_SELECTOR } from "./portalContainer";

/** Seletores de elementos que recebem foco por Tab. */
export const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([tabindex="-1"]):not([type="hidden"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'summary:not([tabindex="-1"])',
  '[contenteditable="true"]:not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
].join(", ");

/**
 * Elementos que casam com o seletor mas não devem receber o foco "pulado":
 * sentinelas de focus trap do Base UI e conteúdo inerte.
 */
function isSkippable(el: HTMLElement): boolean {
  return (
    el.hasAttribute("data-base-ui-focus-guard") ||
    el.closest("[inert]") !== null
  );
}

/**
 * Move o foco `N` posições (negativo volta) entre os elementos focáveis e
 * visíveis do escopo atual — o `form`, dialog, `tabpanel` ou `main` mais
 * próximo do elemento focado (ou o `body`). A navegação é circular.
 *
 * Usado pelos campos para avançar ao próximo campo após uma seleção.
 * Retorna `true` quando o foco foi movido.
 */
export function jumpFocus(N = 1): boolean {
  const active = document.activeElement;

  const scope =
    active?.closest(
      `form, ${PORTAL_CONTAINER_SELECTOR}, [role="tabpanel"], main`,
    ) ?? document.body;

  const elements = Array.from(
    scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter(
    (el) =>
      (el.offsetWidth > 0 || el.offsetHeight > 0 || el === active) &&
      !isSkippable(el),
  );

  if (elements.length === 0) return false;

  const currentIndex = elements.findIndex((el) => el === active);
  if (currentIndex === -1) return false;

  const len = elements.length;
  const nextIndex = (((currentIndex + N) % len) + len) % len;
  const next = elements[nextIndex];
  if (!next || next === active) return false;
  next.focus({ preventScroll: true });
  return document.activeElement === next;
}
