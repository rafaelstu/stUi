import { criarAleatorio, dataAleatoria, mesesEntre } from "./_gerador";

export type RegiaoVenda = "Norte" | "Nordeste" | "Centro-Oeste" | "Sudeste" | "Sul";
export type CanalVenda = "Loja física" | "E-commerce" | "Marketplace" | "Televendas";
export type StatusPedido = "Faturado" | "Pendente" | "Cancelado";

export interface Vendedor {
  id: string;
  nome: string;
  regiao: RegiaoVenda;
}

export interface Produto {
  id: string;
  nome: string;
  categoria: string;
  preco: number;
}

export interface Pedido {
  id: string;
  data: string;
  cliente: string;
  vendedorId: string;
  vendedor: string;
  regiao: RegiaoVenda;
  canal: CanalVenda;
  produtoId: string;
  produto: string;
  categoria: string;
  quantidade: number;
  valor: number;
  status: StatusPedido;
}

export const REGIOES_VENDA: RegiaoVenda[] = ["Norte", "Nordeste", "Centro-Oeste", "Sudeste", "Sul"];
export const CANAIS_VENDA: CanalVenda[] = ["Loja física", "E-commerce", "Marketplace", "Televendas"];

export const VENDEDORES: Vendedor[] = [
  { id: "v1", nome: "Ana Beatriz Souza", regiao: "Sudeste" },
  { id: "v2", nome: "Carlos Eduardo Lima", regiao: "Sudeste" },
  { id: "v3", nome: "Fernanda Rocha", regiao: "Sul" },
  { id: "v4", nome: "Gustavo Henrique Alves", regiao: "Sul" },
  { id: "v5", nome: "Juliana Martins", regiao: "Nordeste" },
  { id: "v6", nome: "Marcos Vinícius Pereira", regiao: "Nordeste" },
  { id: "v7", nome: "Patrícia Gomes", regiao: "Centro-Oeste" },
  { id: "v8", nome: "Rafael Nogueira", regiao: "Norte" },
];

export const PRODUTOS: Produto[] = [
  { id: "p1", nome: "Notebook Pro 14", categoria: "Informática", preco: 6899 },
  { id: "p2", nome: "Monitor 27\" 4K", categoria: "Informática", preco: 2499 },
  { id: "p3", nome: "Smartphone X5", categoria: "Telefonia", preco: 3299 },
  { id: "p4", nome: "Fone sem fio ANC", categoria: "Áudio", preco: 899 },
  { id: "p5", nome: "Caixa de som portátil", categoria: "Áudio", preco: 459 },
  { id: "p6", nome: "Smartwatch Fit", categoria: "Wearables", preco: 1299 },
  { id: "p7", nome: "Teclado mecânico", categoria: "Periféricos", preco: 549 },
  { id: "p8", nome: "Mouse ergonômico", categoria: "Periféricos", preco: 289 },
  { id: "p9", nome: "Tablet 11\"", categoria: "Informática", preco: 2799 },
  { id: "p10", nome: "Roteador Wi-Fi 6", categoria: "Redes", preco: 699 },
];

const CLIENTES = [
  "Mercado Bom Preço",
  "Clínica Vida Plena",
  "Escola Pequeno Saber",
  "Construtora Horizonte",
  "Padaria Pão Dourado",
  "Studio Criativo",
  "Transportes Rápido Sul",
  "Farmácia Saúde Já",
  "Hotel Mar Azul",
  "Advocacia Lima & Rocha",
  "Oficina do Zé",
  "Agropecuária Campo Verde",
  "Café Grão Nobre",
  "Academia Corpo Ativo",
  "Livraria Página 1",
  "Contabilidade Exata",
];

/** Período disponível nos dados. */
export const VENDAS_INICIO = "2026-01-01";
export const VENDAS_FIM = "2026-11-30";
export const MESES_VENDAS = mesesEntre(VENDAS_INICIO, VENDAS_FIM);

/** Meta de faturamento mensal (R$) da empresa inteira. */
export const META_FATURAMENTO_MENSAL = 520_000;

function gerarPedidos(): Pedido[] {
  const rng = criarAleatorio(2026);
  const pedidos: Pedido[] = [];
  for (let i = 0; i < 720; i += 1) {
    const vendedor = rng.item(VENDEDORES);
    const produto = rng.ponderado(PRODUTOS, [5, 4, 6, 7, 5, 4, 4, 5, 3, 3]);
    const canal = rng.ponderado(CANAIS_VENDA, [3, 5, 3, 1]);
    const quantidade = rng.ponderado([1, 2, 3, 5, 10], [10, 5, 3, 2, 1]);
    const desconto = rng.decimal(0, 0.12);
    const data = dataAleatoria(rng, VENDAS_INICIO, VENDAS_FIM);
    // Sazonalidade: novembro (Black Friday) vende mais.
    const fator = data.startsWith("2026-11") ? 1.35 : 1;
    pedidos.push({
      id: `PED-${String(10_000 + i)}`,
      data,
      cliente: rng.item(CLIENTES),
      vendedorId: vendedor.id,
      vendedor: vendedor.nome,
      regiao: vendedor.regiao,
      canal,
      produtoId: produto.id,
      produto: produto.nome,
      categoria: produto.categoria,
      quantidade,
      valor: Math.round(produto.preco * quantidade * (1 - desconto) * fator),
      status: rng.ponderado<StatusPedido>(["Faturado", "Pendente", "Cancelado"], [86, 9, 5]),
    });
  }
  return pedidos.sort((a, b) => b.data.localeCompare(a.data) || a.id.localeCompare(b.id));
}

export const PEDIDOS: Pedido[] = gerarPedidos();
