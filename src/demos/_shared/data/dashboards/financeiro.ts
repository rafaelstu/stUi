import { criarAleatorio, mesesEntre } from "./_gerador";

export type TipoLancamento = "Receita" | "Despesa";
export type StatusLancamento = "Pago" | "Previsto" | "Atrasado";

export interface Lancamento {
  id: string;
  /** Vencimento "YYYY-MM-DD". */
  data: string;
  tipo: TipoLancamento;
  categoria: string;
  centroCusto: string;
  conta: string;
  descricao: string;
  valor: number;
  status: StatusLancamento;
}

export const CENTROS_CUSTO = ["Administrativo", "Comercial", "Operações", "Tecnologia", "Marketing"];

export const CONTAS_BANCARIAS = [
  { value: "bb-0001", label: "Banco do Brasil — CC 0001-9" },
  { value: "itau-4521", label: "Itaú — CC 4521-3" },
  { value: "nubank-pj", label: "Nubank PJ — CC 8890-1" },
  { value: "caixa-poup", label: "Caixa — Poupança 7310-0" },
];

const RECEITAS = [
  { categoria: "Venda de produtos", descricoes: ["Faturamento loja", "Pedido atacado", "Venda e-commerce"], min: 18_000, max: 72_000 },
  { categoria: "Serviços", descricoes: ["Contrato de suporte", "Implantação", "Consultoria"], min: 6_000, max: 28_000 },
  { categoria: "Receitas financeiras", descricoes: ["Rendimento CDB", "Juros recebidos"], min: 600, max: 4_000 },
];

const DESPESAS = [
  { categoria: "Folha de pagamento", descricoes: ["Salários", "Encargos", "Benefícios"], min: 22_000, max: 58_000 },
  { categoria: "Fornecedores", descricoes: ["Compra de mercadorias", "Matéria-prima", "Embalagens"], min: 9_000, max: 45_000 },
  { categoria: "Impostos", descricoes: ["DAS", "ICMS", "ISS"], min: 4_000, max: 19_000 },
  { categoria: "Aluguel e condomínio", descricoes: ["Aluguel sede", "Condomínio"], min: 6_500, max: 9_800 },
  { categoria: "Marketing", descricoes: ["Mídia paga", "Eventos", "Agência"], min: 2_000, max: 14_000 },
  { categoria: "Tecnologia", descricoes: ["Licenças de software", "Nuvem", "Equipamentos"], min: 1_500, max: 11_000 },
  { categoria: "Utilidades", descricoes: ["Energia elétrica", "Internet", "Água"], min: 700, max: 3_800 },
];

export const CATEGORIAS_DESPESA = DESPESAS.map((d) => d.categoria);

export const FINANCEIRO_INICIO = "2026-01";
export const FINANCEIRO_FIM = "2026-12";
export const MESES_FINANCEIRO = mesesEntre(FINANCEIRO_INICIO, FINANCEIRO_FIM);
/** Hoje nos dados de exemplo: lançamentos depois disso são previstos. */
export const HOJE_FINANCEIRO = "2026-11-28";

/** Orçamento anual de despesas por centro de custo (R$). */
export const ORCAMENTO_ANUAL: Record<string, number> = {
  Administrativo: 1_050_000,
  Comercial: 820_000,
  Operações: 1_280_000,
  Tecnologia: 640_000,
  Marketing: 420_000,
};

function gerar(): Lancamento[] {
  const rng = criarAleatorio(4242);
  const lista: Lancamento[] = [];
  let seq = 1;
  for (const mes of MESES_FINANCEIRO) {
    const nReceitas = rng.inteiro(9, 13);
    const nDespesas = rng.inteiro(14, 20);
    const add = (tipo: TipoLancamento, grupo: (typeof RECEITAS)[number]) => {
      const dia = String(rng.inteiro(1, 28)).padStart(2, "0");
      const data = `${mes}-${dia}`;
      const vencido = data < HOJE_FINANCEIRO;
      const status: StatusLancamento = vencido
        ? rng.chance(tipo === "Despesa" ? 0.05 : 0.08)
          ? "Atrasado"
          : "Pago"
        : "Previsto";
      lista.push({
        id: `LC-${String(seq++).padStart(5, "0")}`,
        data,
        tipo,
        categoria: grupo.categoria,
        centroCusto:
          tipo === "Receita"
            ? rng.ponderado(CENTROS_CUSTO, [1, 6, 3, 2, 1])
            : rng.ponderado(CENTROS_CUSTO, [4, 3, 5, 2, 2]),
        conta: rng.ponderado(CONTAS_BANCARIAS, [4, 3, 2, 1]).value,
        descricao: rng.item(grupo.descricoes),
        valor: Math.round(rng.decimal(grupo.min, grupo.max) / 10) * 10,
        status,
      });
    };
    for (let i = 0; i < nReceitas; i += 1) add("Receita", rng.ponderado(RECEITAS, [6, 3, 1]));
    for (let i = 0; i < nDespesas; i += 1) add("Despesa", rng.ponderado(DESPESAS, [2, 3, 2, 1, 2, 2, 2]));
  }
  return lista.sort((a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id));
}

export const LANCAMENTOS: Lancamento[] = gerar();

/** Saldo inicial consolidado das contas em 01/01/2026. */
export const SALDO_INICIAL = 185_000;
