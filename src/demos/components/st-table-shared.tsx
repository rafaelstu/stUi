/**
 * Colunas e componentes reutilizados pelas demos `st-table-*.demo.tsx`.
 * (Não é uma demo: o registro só carrega arquivos `*.demo.tsx`.)
 */
import type { ReactNode } from "react";
import {
  createStColumnHelper,
  type StTableColumnDef,
  type StTableCustomFilterProps,
  type StTableRowTone,
} from "@/components/tables/st-table";
import { cn } from "@/lib/utils";
import {
  STATUS_LABEL,
  formatarData,
  formatarMoeda,
  type Funcionario,
  type Pedido,
  type StatusPedido,
} from "../_shared/data/tabelas";

const pedido = createStColumnHelper<Pedido>();
const funcionario = createStColumnHelper<Funcionario>();

const STATUS_DOT: Record<StatusPedido, string> = {
  pago: "bg-emerald-500",
  pendente: "bg-amber-500",
  enviado: "bg-sky-500",
  cancelado: "bg-destructive",
};

/** Status com texto + ponto colorido (a cor nunca é a única informação). */
export function StatusPedidoBadge({ status }: { status: StatusPedido }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs">
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", STATUS_DOT[status])} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const pedidoTone = (row: Pedido): StTableRowTone =>
  row.status === "cancelado"
    ? "danger"
    : row.status === "pendente"
      ? "warning"
      : row.status === "pago"
        ? "success"
        : null;

/** Filtro customizado: select de status (usado em `meta.filter`). */
export function StatusFilter({ columnId, filterValue, setFilterValue }: StTableCustomFilterProps) {
  return (
    <select
      aria-label="Filtrar coluna Status"
      data-column={columnId}
      className="h-8 w-full rounded-md border border-border bg-background px-1.5 text-xs"
      value={typeof filterValue === "string" ? filterValue : ""}
      onChange={(event) => setFilterValue(event.target.value || undefined)}
    >
      <option value="">Todos</option>
      {(Object.keys(STATUS_LABEL) as StatusPedido[]).map((status) => (
        <option key={status} value={status}>
          {STATUS_LABEL[status]}
        </option>
      ))}
    </select>
  );
}

/** Filtro customizado: valor mínimo (usado em `meta.filter` + `filterFn`). */
export function ValorMinimoFilter({ filterValue, setFilterValue }: StTableCustomFilterProps) {
  return (
    <input
      type="number"
      inputMode="decimal"
      min={0}
      step={50}
      aria-label="Valor mínimo"
      placeholder="Mín. R$"
      className="h-8 w-full rounded-md border border-border bg-background px-1.5 text-right text-xs"
      value={typeof filterValue === "number" ? filterValue : ""}
      onChange={(event) =>
        setFilterValue(event.target.value === "" ? undefined : Number(event.target.value))
      }
    />
  );
}

export const colunasPedidoBasicas: StTableColumnDef<Pedido>[] = [
  pedido.accessor("id", { header: "Pedido", meta: { width: 110 } }),
  pedido.accessor("cliente", { header: "Cliente" }),
  pedido.accessor("cidade", {
    header: "Cidade",
    cell: (info) => `${info.getValue()} – ${info.row.original.uf}`,
  }),
  pedido.accessor("status", {
    header: "Status",
    cell: (info) => <StatusPedidoBadge status={info.getValue()} />,
  }),
  pedido.accessor("valor", {
    header: "Valor",
    cell: (info) => formatarMoeda(info.getValue()),
    meta: { align: "right", numeric: true },
  }),
];

export const colunasPedidoCompletas: StTableColumnDef<Pedido>[] = [
  pedido.accessor("id", { header: "Pedido", meta: { width: 110 } }),
  pedido.accessor("cliente", { header: "Cliente", meta: { width: 170 } }),
  pedido.accessor("email", { header: "E-mail", meta: { width: 240 } }),
  pedido.accessor("cidade", { header: "Cidade", meta: { width: 150 } }),
  pedido.accessor("uf", { header: "UF", meta: { width: 60, align: "center" } }),
  pedido.accessor("status", {
    header: "Status",
    cell: (info) => <StatusPedidoBadge status={info.getValue()} />,
    filterFn: "equalsString",
    meta: { width: 130, filter: StatusFilter },
  }),
  pedido.accessor("itens", {
    header: "Itens",
    meta: { width: 80, align: "right", numeric: true, sum: true },
  }),
  pedido.accessor("valor", {
    header: "Valor",
    cell: (info) => formatarMoeda(info.getValue()),
    meta: { width: 130, align: "right", numeric: true, sum: true },
  }),
  pedido.accessor("data", {
    header: "Data",
    cell: (info) => formatarData(info.getValue()),
    meta: { width: 110 },
  }),
  pedido.accessor("vendedor", { header: "Vendedor", meta: { width: 120 } }),
];

export const colunasFuncionario: StTableColumnDef<Funcionario>[] = [
  funcionario.accessor("nome", { header: "Nome" }),
  funcionario.accessor("cargo", { header: "Cargo" }),
  funcionario.accessor("departamento", { header: "Departamento" }),
  funcionario.accessor("salario", {
    header: "Salário",
    cell: (info) => formatarMoeda(info.getValue()),
    meta: { align: "right", numeric: true },
  }),
  funcionario.accessor("ativo", {
    header: "Situação",
    cell: (info) => (info.getValue() ? "Ativo" : "Desligado"),
    enableColumnFilter: false,
  }),
];

export { pedido as pedidoColumnHelper, funcionario as funcionarioColumnHelper };

/** Moldura com borda/altura para as tabelas das demos. */
export function TableFrame({
  children,
  height = 360,
  className,
}: {
  children: ReactNode;
  height?: number | string;
  className?: string;
}) {
  return (
    <div
      className={cn("flex min-w-0 flex-col overflow-hidden rounded-lg border", className)}
      style={{ height }}
    >
      {children}
    </div>
  );
}

export const getPedidoId = (row: Pedido) => row.id;
export const getPedidoLabel = (row: Pedido) => `${row.id} de ${row.cliente}`;
export const getFuncionarioId = (row: Funcionario) => row.id;
