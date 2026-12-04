import * as React from "react";
import { forwardRef } from "react";
import { cn } from "cn";
import {
  FloatingField,
  FloatingFieldWithMessages,
  FloatingLabel,
  useFloatingFieldA11y,
  type FloatingFieldMessageProps,
} from "./floating-field";
import {
  floatingInvalidClasses,
  getFloatingPlaceholderClass,
} from "./floating-field.styles";
import { Textarea } from "@/components/ui/textarea";

type NativeTextareaProps = React.ComponentPropsWithoutRef<"textarea">;

export type FloatingLabelTextareaProps = Omit<NativeTextareaProps, "value"> &
  FloatingFieldMessageProps & {
    value?: NativeTextareaProps["value"] | null;
    label?: React.ReactNode;
    labelClassName?: string;
    /** Classe do contêiner `FloatingField`. */
    containerClassName?: string;
    alwaysFloatingLabel?: boolean;
    autoResize?: boolean;
    uppercase?: boolean;
  };

const hasTextValue = (val: unknown) =>
  val !== undefined && val !== null && val !== "";

const FloatingLabelTextarea = forwardRef<
  HTMLTextAreaElement,
  FloatingLabelTextareaProps
>(
  (
    {
      id,
      label,
      labelClassName,
      containerClassName,
      alwaysFloatingLabel = false,
      rows = 3,
      className,
      autoResize = false,
      uppercase = false,
      value,
      onChange,
      required,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const localRef = React.useRef<HTMLTextAreaElement>(null);
    const a11y = useFloatingFieldA11y({
      id,
      error,
      helperText,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    });

    // `value` undefined = não controlado (usa `defaultValue`); `null` = vazio.
    const isControlled = value !== undefined;
    const [uncontrolledHasValue, setUncontrolledHasValue] = React.useState(() =>
      hasTextValue(props.defaultValue),
    );
    const hasValue = isControlled ? hasTextValue(value) : uncontrolledHasValue;

    const resize = React.useCallback(() => {
      const el = localRef.current;
      if (!el || !autoResize) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    }, [autoResize]);

    // Reajusta ao digitar e também quando o valor muda por fora (controlado).
    React.useLayoutEffect(() => {
      resize();
    }, [resize, value]);

    React.useImperativeHandle(
      ref,
      () => localRef.current as HTMLTextAreaElement,
    );

    const handleChange: React.ChangeEventHandler<HTMLTextAreaElement> = (
      event,
    ) => {
      if (uppercase) {
        const el = event.target;
        const { selectionStart, selectionEnd } = el;
        const upper = el.value.toUpperCase();
        if (upper !== el.value) {
          el.value = upper;
          // Reatribuir `value` joga o cursor para o fim; restaura a posição.
          if (selectionStart !== null && selectionEnd !== null) {
            el.setSelectionRange(selectionStart, selectionEnd);
          }
        }
      }
      if (!isControlled) {
        setUncontrolledHasValue(event.target.value !== "");
      }
      resize();
      onChange?.(event);
    };

    const floatingLabel = alwaysFloatingLabel || Boolean(props.placeholder);

    return (
      <FloatingFieldWithMessages
        show={a11y.showMessages}
        messages={a11y.messages}
      >
        <FloatingField className={containerClassName}>
          <Textarea
            ref={localRef}
            placeholder=""
            autoComplete="off"
            rows={rows}
            {...(isControlled ? { value: value ?? "" } : {})}
            {...props}
            id={a11y.id}
            required={required}
            aria-required={required || undefined}
            aria-describedby={a11y.describedBy}
            aria-invalid={a11y.ariaInvalid}
            onChange={handleChange}
            className={cn(
              "peer resize-none border rounded-md transition-all duration-200 motion-reduce:transition-none focus:outline-none",
              "focus:ring-2 focus:ring-primary focus:border-primary",
              floatingInvalidClasses,
              getFloatingPlaceholderClass(Boolean(label), floatingLabel),
              className,
            )}
          />
          <FloatingLabel
            htmlFor={a11y.id}
            required={required}
            data-has-value={hasValue}
            data-always-floating={floatingLabel ? true : undefined}
            className={cn("top-2 translate-y-0", labelClassName)}
          >
            {label}
          </FloatingLabel>
        </FloatingField>
      </FloatingFieldWithMessages>
    );
  },
);

FloatingLabelTextarea.displayName = "FloatingLabelTextarea";

export { FloatingLabelTextarea };
