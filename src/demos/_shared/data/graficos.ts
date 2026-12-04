export const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

export const VENDAS_2025 = [118400, 96200, 134800, 142100, 128700, 156300, 149900, 163400, 171200, 158600, 182300, 204700];
export const VENDAS_2024 = [101200, 88900, 117300, 121800, 119400, 133500, 130200, 141700, 149800, 140300, 160100, 176900];
export const DEVOLUCOES = [8400, 6100, 9300, 7800, 8900, 10200, 9100, 11300, 10600, 9800, 12100, 13400];

export const BRL = (v: number | null) =>
  v === null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export const PERCENT = (v: number | null) =>
  v === null ? "—" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

export const CANAIS = [
  { name: "Loja física", value: 48200 },
  { name: "E-commerce", value: 36500 },
  { name: "Marketplace", value: 21800 },
  { name: "Televendas", value: 9400 },
  { name: "Representantes", value: 14100 },
];

export const FAIXAS_ETARIAS = ["0–9", "10–19", "20–29", "30–39", "40–49", "50–59", "60–69", "70+"];
export const POPULACAO_HOMENS = [12400, 13100, 15800, 16900, 14200, 11800, 8300, 4900];
export const POPULACAO_MULHERES = [11900, 12700, 16300, 17800, 15100, 12900, 9700, 6800];

export const RANKING_UNIDADES = [
  { label: "Unidade Curitiba", value: 92.4 },
  { label: "Unidade Porto Alegre", value: 87.1 },
  { label: "Unidade São Paulo", value: 81.6 },
  { label: "Unidade Belo Horizonte", value: 74.9 },
  { label: "Unidade Recife", value: 68.3 },
  { label: "Unidade Salvador", value: 59.8 },
  { label: "Unidade Manaus", value: 47.2 },
];
