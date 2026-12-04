import type { Meta, StoryObj } from "@storybook/react-vite";
import { StPageLayout } from "./st-page-layout";

const Texto = () => (
  <div className="space-y-3 p-4 text-sm">
    {Array.from({ length: 16 }).map((_, i) => (
      <p key={i}>Parágrafo {i + 1}: o faturamento do trimestre superou a meta em 8%.</p>
    ))}
  </div>
);

const meta = {
  title: "Layouts/StPageLayout",
  component: StPageLayout,
  args: {
    header: <div className="border-b bg-card p-3 font-semibold">Cabeçalho</div>,
    footer: <div className="border-t bg-card p-3 text-sm">Rodapé</div>,
    children: <Texto />,
  },
  argTypes: { headerPinned: { control: "boolean" }, footerPinned: { control: "boolean" } },
  decorators: [(Story) => <div className="h-80 overflow-hidden rounded-lg border"><Story /></div>],
} satisfies Meta<typeof StPageLayout>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AmbosFixos: Story = {};
export const HeaderSolto: Story = { args: { headerPinned: false } };
export const FooterSolto: Story = { args: { footerPinned: false } };
export const TudoRola: Story = { args: { headerPinned: false, footerPinned: false } };
export const RegiaoRolavel: Story = { args: { contentLabel: "Texto do relatório" } };
