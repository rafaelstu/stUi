import { criarAleatorio, dataAleatoria, somarDias } from "./_gerador";

export type Sexo = "Feminino" | "Masculino";
export type TipoContrato = "CLT" | "PJ" | "Estágio" | "Temporário";

export interface Colaborador {
  id: string;
  matricula: string;
  nome: string;
  sexo: Sexo;
  nascimento: string;
  departamento: string;
  unidade: string;
  cargo: string;
  admissao: string;
  desligamento: string | null;
  contrato: TipoContrato;
  salario: number;
}

export const UNIDADES_RH = ["São Paulo", "Recife", "Curitiba", "Belo Horizonte", "Porto Alegre"];

export const DEPARTAMENTOS: { nome: string; cargos: string[]; faixa: [number, number] }[] = [
  { nome: "Tecnologia", cargos: ["Desenvolvedor(a)", "Analista de dados", "Tech lead", "QA"], faixa: [6_500, 18_000] },
  { nome: "Comercial", cargos: ["Executivo(a) de contas", "SDR", "Gerente comercial"], faixa: [3_800, 14_000] },
  { nome: "Operações", cargos: ["Analista de operações", "Supervisor(a)", "Assistente"], faixa: [2_600, 9_500] },
  { nome: "Atendimento", cargos: ["Atendente", "Analista de suporte", "Coordenador(a)"], faixa: [2_200, 7_800] },
  { nome: "Financeiro", cargos: ["Analista financeiro", "Controller", "Assistente"], faixa: [3_500, 15_000] },
  { nome: "Pessoas", cargos: ["Analista de RH", "Business partner", "Recrutador(a)"], faixa: [3_800, 12_000] },
  { nome: "Marketing", cargos: ["Designer", "Analista de marketing", "Redator(a)"], faixa: [3_600, 11_000] },
];

export const CONTRATOS: TipoContrato[] = ["CLT", "PJ", "Estágio", "Temporário"];

const NOMES_F = ["Ana", "Beatriz", "Camila", "Daniela", "Eduarda", "Fernanda", "Gabriela", "Helena", "Isabela", "Júlia", "Larissa", "Mariana", "Natália", "Patrícia", "Renata", "Sofia", "Tatiane", "Vitória"];
const NOMES_M = ["André", "Bruno", "Caio", "Diego", "Eduardo", "Felipe", "Gabriel", "Henrique", "Igor", "João", "Lucas", "Mateus", "Otávio", "Pedro", "Rafael", "Samuel", "Thiago", "Vinícius"];
const SOBRENOMES = ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Araújo", "Melo", "Barbosa", "Cardoso"];

/** Faixas etárias da pirâmide (limite inferior inclusivo). */
export const FAIXAS_ETARIAS: { rotulo: string; min: number; max: number }[] = [
  { rotulo: "18–24", min: 18, max: 24 },
  { rotulo: "25–29", min: 25, max: 29 },
  { rotulo: "30–34", min: 30, max: 34 },
  { rotulo: "35–39", min: 35, max: 39 },
  { rotulo: "40–44", min: 40, max: 44 },
  { rotulo: "45–49", min: 45, max: 49 },
  { rotulo: "50–54", min: 50, max: 54 },
  { rotulo: "55+", min: 55, max: 120 },
];

/** Mês de referência mais recente nos dados ("MM/AAAA"). */
export const REFERENCIA_PADRAO_RH = "11/2026";

function gerar(): Colaborador[] {
  const rng = criarAleatorio(777);
  const lista: Colaborador[] = [];
  for (let i = 0; i < 460; i += 1) {
    const sexo: Sexo = rng.chance(0.47) ? "Feminino" : "Masculino";
    const primeiro = rng.item(sexo === "Feminino" ? NOMES_F : NOMES_M);
    const nome = `${primeiro} ${rng.item(SOBRENOMES)} ${rng.item(SOBRENOMES)}`;
    const dep = rng.ponderado(DEPARTAMENTOS, [8, 6, 7, 6, 3, 2, 3]);
    const contrato = rng.ponderado(CONTRATOS, [78, 10, 8, 4]);
    const idade = contrato === "Estágio" ? rng.inteiro(18, 24) : Math.round(rng.decimal(20, 62) * 0.6 + rng.decimal(22, 45) * 0.4);
    const nascimento = dataAleatoria(rng, `${2026 - idade - 1}-12-01`, `${2026 - idade}-11-28`);
    const admissao = dataAleatoria(rng, "2014-01-01", "2026-11-20");
    // ~18% saiu em algum momento depois da admissão.
    const desligamento =
      rng.chance(0.18) && admissao < "2026-10-01"
        ? (() => {
            const d = somarDias(admissao, rng.inteiro(90, 2400));
            return d <= "2026-11-27" ? d : null;
          })()
        : null;
    const [min, max] = dep.faixa;
    lista.push({
      id: `col-${i + 1}`,
      matricula: String(10_000 + i * 7),
      nome,
      sexo,
      nascimento,
      departamento: dep.nome,
      unidade: rng.ponderado(UNIDADES_RH, [8, 3, 3, 3, 2]),
      cargo: rng.item(dep.cargos),
      admissao,
      desligamento,
      contrato,
      salario: Math.round(rng.decimal(min, max) / 50) * 50,
    });
  }
  return lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

export const COLABORADORES: Colaborador[] = gerar();
