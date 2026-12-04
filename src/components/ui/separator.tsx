import type * as React from "react"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { cn } from "cn"

function Separator({
  className,
  orientation = "horizontal",
  decorative = false,
  ...props
}: SeparatorPrimitive.Props & {
  /**
   * Separador puramente visual: some da árvore de acessibilidade
   * (`role="none"`) em vez de ser anunciado como `separator`.
   */
  decorative?: boolean
}) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      {...(decorative
        ? { role: "none", "aria-orientation": undefined }
        : null)}
      className={cn(
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }

export type SeparatorProps = React.ComponentProps<typeof Separator>
