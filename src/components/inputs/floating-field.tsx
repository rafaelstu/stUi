import * as React from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { jumpFocus } from "@/utils/focusHelper";
import { RequiredLabel } from "./required-label";

/** Marca o container do campo, usado para exibir o tooltip da label truncada. */
const floatingFieldAttr = "data-floating-field";
/** Marca que o `title` do container foi definido por este componente. */
const floatingTitleAttr = "data-floating-label-title";

type FloatingLabelProps = React.ComponentPropsWithoutRef<typeof Label> & {
  /** Quando true, a label fica sempre flutuante (como se tivesse valor/foco). */
  alwaysFloatingLabel?: boolean;
  /** Quando true, exibe um asterisco vermelho ao lado do texto da label. */
  required?: boolean;
};

/** Extrai o texto apenas quando a label é simples (string/número). */
function getLabelText(children: React.ReactNode): string | undefined {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (Array.isArray(children)) {
    const parts = children.map(getLabelText);
    return parts.every((part) => part !== undefined)
      ? parts.join("")
      : undefined;
  }
  return undefined;
}

/**
 * A label precisa caber em uma única linha: no estado flutuante ela fica
 * ancorada na borda superior e qualquer linha extra desce sobre o valor.
 * Por isso ela é truncada com reticências e limitada à largura do campo.
 * O limite é reaplicado nos estados flutuantes maior (dividido por 0.75)
 * para compensar o `scale-75`.
 */
const floatingMaxWidthClasses = [
  "peer-focus:max-w-[calc(133.333%-var(--floating-label-reserve-float,1.333rem))]",
  "group-focus-within:max-w-[calc(133.333%-var(--floating-label-reserve-float,1.333rem))]",
  "data-[has-value=true]:max-w-[calc(133.333%-var(--floating-label-reserve-float,1.333rem))]",
  "data-[always-floating=true]:max-w-[calc(133.333%-var(--floating-label-reserve-float,1.333rem))]",
].join(" ");

const FloatingLabel = React.forwardRef<HTMLLabelElement, FloatingLabelProps>(
  (
    {
      className,
      alwaysFloatingLabel = false,
      required = false,
      children,
      title,
      ...props
    },
    forwardedRef,
  ) => {
    const labelRef = React.useRef<HTMLLabelElement | null>(null);
    const labelText = getLabelText(children);
    const tooltipText = title ?? labelText;

    const setRefs = React.useCallback(
      (node: HTMLLabelElement | null) => {
        labelRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef)
          (forwardedRef as React.MutableRefObject<HTMLLabelElement | null>).current =
            node;
      },
      [forwardedRef],
    );

    /**
     * O label tem `pointer-events-none`, então um `title` nele nunca aparece.
     * Quando o texto é cortado, o título é aplicado no container do campo
     * (que recebe o hover) e removido assim que o texto voltar a caber.
     */
    React.useEffect(() => {
      const el = labelRef.current;
      if (!el || !tooltipText) return;
      const host = el.closest<HTMLElement>(`[${floatingFieldAttr}]`);
      if (!host) return;

      const sync = () => {
        const ownsTitle = host.getAttribute(floatingTitleAttr) === "true";
        const hasForeignTitle = host.hasAttribute("title") && !ownsTitle;
        const truncated = el.scrollWidth > el.clientWidth + 1;
        const shouldApply = Boolean(title) || truncated;

        if (shouldApply && !hasForeignTitle) {
          host.setAttribute("title", tooltipText);
          host.setAttribute(floatingTitleAttr, "true");
          return;
        }

        if (ownsTitle) {
          host.removeAttribute("title");
          host.removeAttribute(floatingTitleAttr);
        }
      };

      sync();
      const observer = new ResizeObserver(sync);
      observer.observe(el);

      return () => {
        observer.disconnect();
        if (host.getAttribute(floatingTitleAttr) === "true") {
          host.removeAttribute("title");
          host.removeAttribute(floatingTitleAttr);
        }
      };
    }, [title, tooltipText]);

    return (
      <Label
        data-always-floating={alwaysFloatingLabel ? true : undefined}
        className={cn(
          "absolute inset-s-2 top-1/2 origin-left -translate-y-1/2 scale-100 " +
            "block truncate max-w-[calc(100%-var(--floating-label-reserve,1rem))] " +
            "pointer-events-none bg-transparent px-1 text-sm text-muted-foreground duration-300 cursor-text " +
            "motion-reduce:transition-none peer-aria-invalid:text-destructive " +
            "peer-focus:top-2 peer-focus:-translate-y-4 peer-focus:scale-75 " +
            "peer-focus:bg-background peer-focus:text-primary " +
            "group-focus-within:top-2 group-focus-within:-translate-y-4 group-focus-within:scale-75 " +
            "group-focus-within:bg-background group-focus-within:text-primary " +
            "data-[has-value=true]:top-2 data-[has-value=true]:-translate-y-4 " +
            "data-[has-value=true]:scale-75 data-[has-value=true]:bg-background " +
            "data-[always-floating=true]:top-2 data-[always-floating=true]:-translate-y-4 " +
            "data-[always-floating=true]:scale-75 data-[always-floating=true]:bg-background",
          floatingMaxWidthClasses,
          className,
        )}
        ref={setRefs}
        title={title}
        {...props}
      >
        {required ? <RequiredLabel>{children}</RequiredLabel> : children}
      </Label>
    );
  },
);
FloatingLabel.displayName = "FloatingLabel";

type FloatingFieldProps = React.ComponentPropsWithoutRef<"div">;

const FloatingField = React.forwardRef<HTMLDivElement, FloatingFieldProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        data-floating-field=""
        className={cn("group relative w-full self-start", className)}
        {...props}
      />
    );
  },
);
FloatingField.displayName = "FloatingField";

/** Marca botões auxiliares (limpar, ícone de ação) que pertencem ao campo. */
const floatingFieldActionAttr = "data-floating-field-action";

/**
 * Move o foco para o próximo campo (como `jumpFocus`), pulando botões
 * auxiliares do mesmo campo (marcados com `data-floating-field-action`).
 * Assim o fluxo "Enter avança para o próximo campo" continua funcionando
 * mesmo quando o botão de ação do campo é alcançável por Tab.
 */
function jumpFocusPastField(step = 1) {
  const start = document.activeElement as HTMLElement | null;
  const host = start?.closest(`[${floatingFieldAttr}]`);
  jumpFocus(step);
  for (let guard = 0; guard < 5; guard++) {
    const current = document.activeElement;
    if (
      !host ||
      !current ||
      current === start ||
      !host.contains(current) ||
      !current.hasAttribute(floatingFieldActionAttr)
    ) {
      return;
    }
    jumpFocus(step);
  }
}

/** Props de mensagens/validação compartilhadas pelos campos floating. */
type FloatingFieldMessageProps = {
  /**
   * Mensagem de erro exibida abaixo do campo. Qualquer valor "truthy" marca
   * o controle com `aria-invalid`; um texto/JSX também é ligado via
   * `aria-describedby` e anunciado (região `aria-live`). Use `true` para
   * marcar inválido sem mensagem.
   *
   * Dica: passe a prop sempre (mesmo `undefined`) quando o erro puder
   * aparecer depois, para que a estrutura do DOM não mude e o foco não se perca.
   */
  error?: React.ReactNode;
  /** Texto de ajuda exibido abaixo do campo, ligado via `aria-describedby`. */
  helperText?: React.ReactNode;
};

function isRenderableMessage(node: React.ReactNode): boolean {
  return (
    node !== undefined &&
    node !== null &&
    node !== false &&
    node !== true &&
    node !== ""
  );
}

type UseFloatingFieldA11yOptions = FloatingFieldMessageProps & {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  /** Força a reserva da área de mensagens (estrutura estável). */
  withMessages?: boolean;
};

/**
 * Resolve ids e atributos ARIA de um campo floating:
 * - `id` estável (gera um com `useId` quando não informado) para o `htmlFor`;
 * - `aria-describedby` combinando o do consumidor + ajuda + erro;
 * - `aria-invalid` quando há erro.
 */
function useFloatingFieldA11y({
  id,
  error,
  helperText,
  "aria-describedby": describedByProp,
  "aria-invalid": invalidProp,
  withMessages,
}: UseFloatingFieldA11yOptions) {
  const generatedId = React.useId();
  const fieldId = id || generatedId;
  const helperId = `${fieldId}-ajuda`;
  const errorId = `${fieldId}-erro`;
  const hasHelper = isRenderableMessage(helperText);
  const hasErrorMessage = isRenderableMessage(error);
  const invalid =
    Boolean(error) ||
    (invalidProp !== undefined && invalidProp !== false && invalidProp !== "false");
  const describedBy =
    [describedByProp, hasHelper ? helperId : null, hasErrorMessage ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return {
    id: fieldId,
    helperId,
    errorId,
    describedBy,
    invalid,
    /** `aria-invalid` pronto para espalhar no controle. */
    ariaInvalid: invalid
      ? invalidProp === "grammar" || invalidProp === "spelling"
        ? invalidProp
        : true
      : undefined,
    showMessages:
      Boolean(withMessages) || error !== undefined || helperText !== undefined,
    messages: {
      helperId,
      errorId,
      helperText,
      error,
    } satisfies FloatingFieldMessagesProps,
  };
}

type FloatingFieldMessagesProps = FloatingFieldMessageProps & {
  helperId: string;
  errorId: string;
  className?: string;
};

/**
 * Área de ajuda/erro abaixo do campo. O contêiner do erro fica sempre montado
 * (com `aria-live="polite"`) para que a mensagem seja anunciada quando surgir.
 */
function FloatingFieldMessages({
  helperId,
  errorId,
  helperText,
  error,
  className,
}: FloatingFieldMessagesProps) {
  const hasHelper = isRenderableMessage(helperText);
  const hasError = isRenderableMessage(error);
  return (
    <div className={cn("flex flex-col gap-0.5 px-1 text-xs", className)}>
      {hasHelper ? (
        <p id={helperId} className="text-muted-foreground">
          {helperText}
        </p>
      ) : null}
      <p
        id={errorId}
        aria-live="polite"
        className={cn("text-destructive", !hasError && "sr-only")}
      >
        {hasError ? error : null}
      </p>
    </div>
  );
}

/**
 * Envolve o campo com a área de mensagens quando necessário. Sem `helperText`
 * nem `error` devolve o próprio campo, preservando o layout existente.
 */
function FloatingFieldWithMessages({
  show,
  messages,
  children,
  className,
}: {
  show: boolean;
  messages: FloatingFieldMessagesProps;
  children: React.ReactNode;
  className?: string;
}) {
  if (!show) return <>{children}</>;
  return (
    <div
      data-slot="floating-field-wrapper"
      className={cn("flex w-full min-w-0 flex-col gap-1 self-start", className)}
    >
      {children}
      <FloatingFieldMessages {...messages} />
    </div>
  );
}

export type {
  FloatingLabelProps,
  FloatingFieldProps,
  FloatingFieldMessageProps,
  FloatingFieldMessagesProps,
  UseFloatingFieldA11yOptions,
};
export {
  FloatingLabel,
  FloatingField,
  FloatingFieldMessages,
  FloatingFieldWithMessages,
  floatingFieldActionAttr,
  jumpFocusPastField,
  useFloatingFieldA11y,
};
