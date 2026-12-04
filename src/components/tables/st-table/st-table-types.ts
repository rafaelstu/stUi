import type * as React from "react";

export type StTableSelectionMode = "single" | "multi";

export type StTableRowMove = {
  activeId: string;
  overId: string;
  position: "before" | "after";
};

/** Ação customizada exibida no menu "Ações da linha" (`rowActions`). */
export type StTableRowAction = {
  /** Chave estável (padrão: `label`). */
  id?: string;
  label: string;
  /** Ícone decorativo (recebe `aria-hidden` automaticamente). */
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Estilo de ação destrutiva (texto em vermelho). */
  destructive?: boolean;
  onSelect: () => void;
};
