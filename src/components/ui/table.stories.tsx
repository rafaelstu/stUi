import type { Meta, StoryObj } from "@storybook/react-vite";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "./table";

const LINHAS = [
  { n: "PED-1042", c: "Padaria Pão Dourado", v: "R$ 1.250,90" },
  { n: "PED-1043", c: "Mercado Bom Preço", v: "R$ 389,50" },
  { n: "PED-1044", c: "Farmácia Saúde+", v: "R$ 2.780,00" },
];

const meta = {
  title: "UI/Table",
  component: Table,
  args: { containerClassName: "" },
  render: (args) => (
    <Table {...args}>
      <TableCaption>Pedidos de novembro</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Pedido</TableHead>
          <TableHead scope="col">Cliente</TableHead>
          <TableHead scope="col" className="text-right">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {LINHAS.map((l) => (
          <TableRow key={l.n}>
            <TableCell>{l.n}</TableCell>
            <TableCell>{l.c}</TableCell>
            <TableCell className="text-right">{l.v}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AlturaMaxima: Story = { args: { containerClassName: "max-h-24 overflow-y-auto" } };

export const ComRodape: Story = {
  render: () => (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Item</TableHead>
          <TableHead scope="col" className="text-right">Valor</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>Assinatura</TableCell>
          <TableCell className="text-right">R$ 499,00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell className="text-right">R$ 499,00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};
