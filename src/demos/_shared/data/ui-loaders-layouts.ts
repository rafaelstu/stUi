/**
 * Dados de exemplo compartilhados pelas demos do grupo "UI, Loaders e Layouts".
 */

export interface DemoPessoa {
  id: string;
  nome: string;
  cargo: string;
  email: string;
  iniciais: string;
  /** Cor de fundo (hex) usada para gerar o avatar SVG. */
  cor: string;
  online: boolean;
}

export const PESSOAS: DemoPessoa[] = [
  { id: "1", nome: "Ana Beatriz Souza", cargo: "Gerente de Vendas", email: "ana.souza@empresa.com.br", iniciais: "AS", cor: "#0f4c5c", online: true },
  { id: "2", nome: "Carlos Eduardo Lima", cargo: "Analista Financeiro", email: "carlos.lima@empresa.com.br", iniciais: "CL", cor: "#37a7c6", online: false },
  { id: "3", nome: "Fernanda Ribeiro", cargo: "Coordenadora de RH", email: "fernanda.ribeiro@empresa.com.br", iniciais: "FR", cor: "#7c3aed", online: true },
  { id: "4", nome: "João Pedro Alves", cargo: "Desenvolvedor", email: "joao.alves@empresa.com.br", iniciais: "JA", cor: "#ea580c", online: true },
  { id: "5", nome: "Mariana Costa", cargo: "Designer de Produto", email: "mariana.costa@empresa.com.br", iniciais: "MC", cor: "#16a34a", online: false },
  { id: "6", nome: "Rafael Oliveira", cargo: "Suporte Técnico", email: "rafael.oliveira@empresa.com.br", iniciais: "RO", cor: "#dc2626", online: false },
];

/** Avatar SVG em data URI (sem rede): círculo colorido com as iniciais. */
export function avatarDataUri(pessoa: Pick<DemoPessoa, "iniciais" | "cor">): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">` +
    `<rect width="80" height="80" fill="${pessoa.cor}"/>` +
    `<text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" ` +
    `font-family="sans-serif" font-size="30" font-weight="600" fill="#fff">${pessoa.iniciais}</text>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export interface DemoPedido {
  numero: string;
  cliente: string;
  cidade: string;
  status: "Pago" | "Pendente" | "Cancelado" | "Enviado";
  valor: number;
  data: string;
}

export const PEDIDOS: DemoPedido[] = [
  { numero: "PED-1042", cliente: "Padaria Pão Dourado", cidade: "São Paulo - SP", status: "Pago", valor: 1250.9, data: "2026-11-02" },
  { numero: "PED-1043", cliente: "Mercado Bom Preço", cidade: "Belo Horizonte - MG", status: "Pendente", valor: 389.5, data: "2026-11-03" },
  { numero: "PED-1044", cliente: "Farmácia Saúde+", cidade: "Curitiba - PR", status: "Enviado", valor: 2780, data: "2026-11-05" },
  { numero: "PED-1045", cliente: "Livraria Página Viva", cidade: "Recife - PE", status: "Cancelado", valor: 145.2, data: "2026-11-06" },
  { numero: "PED-1046", cliente: "Oficina Duas Rodas", cidade: "Porto Alegre - RS", status: "Pago", valor: 932.75, data: "2026-11-08" },
  { numero: "PED-1047", cliente: "Café Grão Nobre", cidade: "Salvador - BA", status: "Pendente", valor: 610, data: "2026-11-09" },
];

export const formatBRL = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDataBR = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("pt-BR");

/** Parágrafos longos para demonstrar rolagem em layouts. */
export const PARAGRAFOS = [
  "O faturamento consolidado do trimestre superou a meta em 8%, puxado principalmente pelas regiões Sul e Sudeste.",
  "A taxa de inadimplência caiu para 2,3%, o menor patamar dos últimos dois anos, após a renegociação de contratos.",
  "O tempo médio de entrega foi reduzido de 4,1 para 3,2 dias úteis com a abertura do novo centro de distribuição.",
  "O índice de satisfação dos clientes (NPS) chegou a 72 pontos, com destaque para o atendimento via chat.",
  "Os custos operacionais subiram 3% acima da inflação, impactados por reajustes de frete e energia elétrica.",
  "A equipe comercial recebeu doze novos integrantes, distribuídos entre as filiais de Campinas e Florianópolis.",
  "O lançamento da linha de produtos sustentáveis representou 11% das vendas do período.",
  "Foram concluídas 18 auditorias internas, sem apontamentos críticos de conformidade.",
];
