import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBRL, formatDataBR, PEDIDOS } from "../_shared/data/ui-loaders-layouts";
import { defineDemo } from "../_shared/types";

const TOTAL = PEDIDOS.reduce((soma, p) => soma + p.valor, 0);

function TabelaPedidos({ className, containerClassName, caption = true }: { className?: string; containerClassName?: string; caption?: boolean }) {
  return (
    <Table className={className} containerClassName={containerClassName}>
      {caption ? <TableCaption>Pedidos de novembro de 2026</TableCaption> : null}
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Pedido</TableHead>
          <TableHead scope="col">Cliente</TableHead>
          <TableHead scope="col">Data</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col" className="text-right">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {PEDIDOS.map((p) => (
          <TableRow key={p.numero}>
            <TableCell className="font-medium">{p.numero}</TableCell>
            <TableCell>{p.cliente}</TableCell>
            <TableCell>{formatDataBR(p.data)}</TableCell>
            <TableCell><Badge variant="outline">{p.status}</Badge></TableCell>
            <TableCell className="text-right">{formatBRL(p.valor)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default defineDemo({
  id: "table",
  title: "Table (primitivo)",
  category: "UI",
  description: "Primitivos semânticos de tabela HTML estilizados, com wrapper de rolagem horizontal.",
  components: ["Table", "TableHeader", "TableBody", "TableFooter", "TableRow", "TableHead", "TableCell", "TableCaption"],
  keywords: ["tabela", "grade", "linhas", "colunas", "table"],
  sections: [
    {
      id: "basico",
      title: "Com legenda",
      props: ["TableCaption", 'scope="col"'],
      render: () => <TabelaPedidos />,
    },
    {
      id: "rodape",
      title: "Com rodapé de total",
      props: ["TableFooter", "colSpan"],
      render: () => (
        <Table>
          <TableCaption>Total de pedidos faturados</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Pedido</TableHead>
              <TableHead scope="col" className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PEDIDOS.map((p) => (
              <TableRow key={p.numero}>
                <TableCell>{p.numero}</TableCell>
                <TableCell className="text-right">{formatBRL(p.valor)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell>Total</TableCell>
              <TableCell className="text-right">{formatBRL(TOTAL)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      ),
    },
    {
      id: "selecionada",
      title: "Linha selecionada",
      props: ['data-state="selected"'],
      render: () => (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Pedido</TableHead>
              <TableHead scope="col">Cliente</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PEDIDOS.slice(0, 4).map((p, i) => (
              <TableRow key={p.numero} data-state={i === 1 ? "selected" : undefined} aria-selected={i === 1 || undefined}>
                <TableCell>{p.numero}</TableCell>
                <TableCell>{p.cliente}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ),
    },
    {
      id: "rolagem-vertical",
      title: "Altura máxima com rolagem",
      description: "`containerClassName` controla o wrapper (ex.: altura máxima).",
      props: ['containerClassName="max-h-40 overflow-y-auto"'],
      render: () => <TabelaPedidos containerClassName="max-h-40 overflow-y-auto rounded-md border" caption={false} />,
    },
    {
      id: "rolagem-horizontal",
      title: "Rolagem horizontal",
      props: ['className="min-w-[48rem]"'],
      render: () => (
        <div className="max-w-md rounded-md border">
          <TabelaPedidos className="min-w-3xl" caption={false} />
        </div>
      ),
    },
  ],
});
