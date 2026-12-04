import { cn } from "cn";
import { CloudUpload, X } from "lucide-react";
import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  FloatingField,
  FloatingFieldMessages,
  FloatingLabel,
  floatingFieldActionAttr,
  useFloatingFieldA11y,
} from "./floating-field";
import {
  floatingFieldBoxClasses,
  getFloatingLabelOffsetClass,
} from "./floating-field.styles";

/** Motivo pelo qual um arquivo foi recusado pelo dropzone. */
export type FileDropzoneRejectionReason = "type" | "size" | "too-many";

export interface FileDropzoneRejection {
  file: File;
  reason: FileDropzoneRejectionReason;
  /** Mensagem em pt-BR já formatada (também exibida/anunciada pelo campo). */
  message: string;
}

export interface FloatingLabelFileDropzoneProps {
  id: string;
  value?: File | null;
  onChange: (file: File | null) => void;
  accept?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  labelClassName?: string;
  inputClassName?: string;
  alwaysFloatingLabel?: boolean;
  /** Classe do wrapper externo (campo + mensagens). */
  className?: string;
  /** `name` do `<input type="file">` (envio via formulário nativo). */
  name?: string;
  /** Marca o campo como obrigatório (asterisco visual + `required`). */
  required?: boolean;
  /** Tamanho máximo do arquivo, em bytes. */
  maxSize?: number;
  /** Chamado quando um arquivo é recusado (tipo, tamanho ou excesso de arquivos). */
  onReject?: (rejection: FileDropzoneRejection) => void;
  /** Mostra o botão "Remover arquivo" quando há arquivo. Padrão: `true`. */
  clearable?: boolean;
  /** Mensagem de erro externa (tem prioridade sobre a de arquivo recusado). */
  error?: ReactNode;
  /** Texto de ajuda abaixo do campo (ex.: tipos aceitos e tamanho máximo). */
  helperText?: ReactNode;
}

/** Formata bytes em pt-BR (ex.: `1,5 MB`). */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit++;
  }
  const formatted = size.toLocaleString("pt-BR", {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  });
  return `${formatted} ${units[unit]}`;
}

/**
 * Verifica se o arquivo atende ao `accept` (mesma sintaxe do input nativo:
 * extensões `.pdf`, MIME exato `application/pdf` ou curinga `image/*`).
 * Necessário porque arquivos arrastados não passam pelo filtro do navegador.
 */
export function fileMatchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || "").toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

const FloatingLabelFileDropzone = ({
  id,
  value = null,
  onChange,
  accept,
  label = "Arquivo",
  placeholder = "Selecionar ou arrastar arquivo...",
  disabled = false,
  labelClassName,
  inputClassName,
  alwaysFloatingLabel = false,
  className,
  name,
  required = false,
  maxSize,
  onReject,
  clearable = true,
  error,
  helperText,
}: FloatingLabelFileDropzoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [rejectionMessage, setRejectionMessage] = useState<string | null>(
    null,
  );
  const [announcement, setAnnouncement] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const displayedError = error ?? rejectionMessage ?? undefined;
  const a11y = useFloatingFieldA11y({
    id,
    error: displayedError,
    helperText,
    withMessages: true,
  });
  const fileNameId = `${id}-arquivo`;
  const describedBy = [fileNameId, a11y.describedBy].filter(Boolean).join(" ");

  const openPicker = () => {
    if (!disabled) fileRef.current?.click();
  };

  const reject = (file: File, reason: FileDropzoneRejectionReason) => {
    const message =
      reason === "type"
        ? `Arquivo "${file.name}" recusado: tipo não permitido.`
        : reason === "size"
          ? `Arquivo "${file.name}" recusado: excede o limite de ${formatFileSize(maxSize ?? 0)}.`
          : `Arquivo "${file.name}" ignorado: apenas um arquivo é permitido.`;
    onReject?.({ file, reason, message });
    return message;
  };

  /** Valida e aplica a lista de arquivos vinda do seletor ou do drop. */
  const acceptFiles = (files: FileList | File[] | null | undefined) => {
    const list = files ? Array.from(files) : [];
    const [first, ...rest] = list;
    if (!first) return;

    for (const extra of rest) reject(extra, "too-many");

    let message: string | null = null;
    if (!fileMatchesAccept(first, accept)) message = reject(first, "type");
    else if (maxSize !== undefined && first.size > maxSize)
      message = reject(first, "size");

    if (message) {
      setRejectionMessage(message);
      // Sem erro externo, a própria área de erro (aria-live) já anuncia.
      setAnnouncement(error ? message : "");
      return;
    }

    setRejectionMessage(null);
    setAnnouncement(
      `Arquivo selecionado: ${first.name} (${formatFileSize(first.size)}).`,
    );
    onChange(first);
  };

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setRejectionMessage(null);
    setAnnouncement(value ? `Arquivo ${value.name} removido.` : "");
    onChange(null);
    fileRef.current?.focus();
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) {
      acceptFiles(event.dataTransfer.files);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFiles(event.target.files);
    // Permite escolher o mesmo arquivo de novo (o `change` dispararia nada).
    event.target.value = "";
  };

  const handleContainerClick = (event: MouseEvent<HTMLDivElement>) => {
    // O `click()` programático no input borbulha até aqui: ignora para não
    // reabrir o seletor; botões internos tratam o próprio clique.
    if (event.target === fileRef.current) return;
    if ((event.target as HTMLElement).closest("button")) return;
    openPicker();
  };

  const active = isDragging && !disabled;
  const showClear = clearable && value && !disabled;

  return (
    <div
      data-slot="floating-field-wrapper"
      className={cn("flex w-full min-w-0 flex-col gap-1 self-start", className)}
    >
      <FloatingField
        onClick={handleContainerClick}
        onDragEnter={() => !disabled && setIsDragging(true)}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        data-dragging={active ? true : undefined}
        className={cn(!disabled && "cursor-pointer")}
      >
        <div
          className={cn(
            floatingFieldBoxClasses,
            "peer ps-10",
            showClear && "pe-9",
            "focus-within:ring-2",
            !disabled && "cursor-pointer hover:border-primary/60",
            disabled && "cursor-not-allowed opacity-50",
            a11y.invalid && "border-destructive focus-within:border-destructive focus-within:ring-destructive/40",
            active && "border-primary border-dashed bg-primary/5 text-primary",
            inputClassName,
          )}
        >
          {/*
            O próprio `<input type="file">` (visualmente oculto) é o controle
            focável: Tab chega nele, Enter/Espaço abrem o seletor nativo e o
            label é associado via `htmlFor`.
          */}
          <input
            ref={fileRef}
            id={id}
            name={name}
            type="file"
            accept={accept}
            disabled={disabled}
            required={required && !value}
            aria-required={required || undefined}
            aria-invalid={a11y.ariaInvalid}
            aria-describedby={describedBy}
            className="sr-only"
            onChange={handleInputChange}
          />
          <span
            id={fileNameId}
            className={cn(
              "min-w-0 flex-1 truncate",
              !value && "text-muted-foreground",
              active && "text-primary",
            )}
          >
            {value ? (
              <>
                <span className="sr-only">Arquivo selecionado: </span>
                {value.name}
                <span className="text-muted-foreground">
                  {" "}
                  ({formatFileSize(value.size)})
                </span>
              </>
            ) : active ? (
              "Solte o arquivo aqui"
            ) : (
              placeholder
            )}
          </span>
        </div>
        <div className="absolute inset-y-0 inset-s-2 flex items-center pointer-events-none">
          <CloudUpload
            aria-hidden="true"
            className={cn(
              "h-4 w-4",
              active ? "text-primary" : "text-muted-foreground",
            )}
          />
        </div>
        {showClear ? (
          <div className="absolute inset-y-0 inset-e-1.5 flex items-center">
            <button
              type="button"
              onClick={handleClear}
              {...{ [floatingFieldActionAttr]: "" }}
              aria-label={`Remover arquivo ${value.name}`}
              className="flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary motion-reduce:transition-none"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        ) : null}
        <FloatingLabel
          htmlFor={id}
          required={required}
          data-has-value={true}
          data-always-floating={alwaysFloatingLabel ? true : undefined}
          className={cn(getFloatingLabelOffsetClass(true), labelClassName)}
        >
          {label}
        </FloatingLabel>
      </FloatingField>
      {/* Anuncia seleção, remoção e recusa de arquivos (inclusive via drop). */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <FloatingFieldMessages {...a11y.messages} />
    </div>
  );
};

export { FloatingLabelFileDropzone };
