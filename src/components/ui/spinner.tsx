import type * as React from "react"
import { cn } from "cn"
import { Loader2Icon } from "lucide-react"

/**
 * Indicador de carregamento giratório. Por padrão é um `role="status"` com
 * rótulo "Carregando"; passe `aria-label` para trocar o texto ou
 * `aria-hidden` quando outro elemento já anuncia o carregamento (ex.: dentro
 * de um botão com texto "Salvando…").
 */
function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true"
  return (
    <Loader2Icon
      data-slot="spinner"
      role={hidden ? undefined : "status"}
      aria-label={hidden ? undefined : "Carregando"}
      className={cn(
        "size-4 animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]",
        className
      )}
      {...props}
    />
  )
}

export { Spinner }

export type SpinnerProps = React.ComponentProps<typeof Spinner>
