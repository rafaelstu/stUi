import * as React from "react"

export const MOBILE_BREAKPOINT = 768
const MOBILE_QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

function subscribe(onChange: () => void) {
  if (typeof window === "undefined") return () => {}
  const mql = window.matchMedia?.(MOBILE_QUERY)
  mql?.addEventListener?.("change", onChange)
  // `resize` cobre ambientes sem `matchMedia` funcional (ex.: jsdom).
  window.addEventListener("resize", onChange)
  return () => {
    mql?.removeEventListener?.("change", onChange)
    window.removeEventListener("resize", onChange)
  }
}

function getSnapshot() {
  return window.innerWidth < MOBILE_BREAKPOINT
}

function getServerSnapshot() {
  return false
}

/**
 * `true` quando a viewport tem menos de 768px. Usa `useSyncExternalStore`,
 * então o valor já é correto no primeiro render (sem "piscar" o layout
 * desktop no celular).
 */
export function useIsMobile() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
