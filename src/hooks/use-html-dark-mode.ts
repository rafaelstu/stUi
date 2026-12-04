import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  if (typeof document === "undefined" || typeof MutationObserver === "undefined") {
    return () => {};
  }
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  return false;
}

/**
 * Detecta o modo escuro pela classe `dark` do `<html>` (padrão Tailwind) e
 * reage a trocas em tempo real. `explicitTheme` tem prioridade sobre a detecção.
 *
 * Usa `useSyncExternalStore`: o valor fica correto já no primeiro render e
 * também quando `explicitTheme` volta a ser `undefined` (antes ficava o
 * valor antigo, de quando o observer estava desligado).
 */
export function useHtmlDarkMode(explicitTheme?: "light" | "dark"): boolean {
  const autoDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (explicitTheme) return explicitTheme === "dark";
  return autoDark;
}
