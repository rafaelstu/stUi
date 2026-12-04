import { criarAleatorio } from "./_gerador";

export type Turno = "Manhã" | "Tarde" | "Noite";

export interface Desempenho {
  id: string;
  alunoId: string;
  aluno: string;
  curso: string;
  turma: string;
  turno: Turno;
  /** "AAAA/Qn". */
  quadrimestre: string;
  media: number;
  frequencia: number;
}

export const QUADRIMESTRES = ["2025/Q1", "2025/Q2", "2025/Q3", "2026/Q1", "2026/Q2", "2026/Q3"];
export const QUADRIMESTRE_PADRAO = "2026/Q3";
export const CURSOS = ["Ensino Médio", "Técnico em Informática", "Técnico em Enfermagem", "Administração"];
export const TURNOS: Turno[] = ["Manhã", "Tarde", "Noite"];
export const MEDIA_MINIMA = 6;
export const FREQUENCIA_MINIMA = 75;

const NOMES = ["Ana Clara", "Bruno", "Camila", "Davi", "Eduarda", "Felipe", "Giovana", "Heitor", "Isabela", "João Pedro", "Kauã", "Larissa", "Miguel", "Nicole", "Otávio", "Paula", "Rafaela", "Sofia", "Thiago", "Valentina"];
const SOBRENOMES = ["Almeida", "Barros", "Cardoso", "Dias", "Esteves", "Fontes", "Guedes", "Henrique", "Macedo", "Nogueira", "Pires", "Teixeira"];

function gerar(): Desempenho[] {
  const rng = criarAleatorio(31415);
  const lista: Desempenho[] = [];
  for (let i = 0; i < 120; i += 1) {
    const curso = rng.item(CURSOS);
    const turno = rng.ponderado(TURNOS, [40, 35, 25]);
    const turma = `${CURSOS.indexOf(curso) + 1}0${rng.inteiro(1, 3)}`;
    const aluno = `${rng.item(NOMES)} ${rng.item(SOBRENOMES)}`;
    const perfil = rng.decimal(4.8, 8.8);
    for (const quadrimestre of QUADRIMESTRES) {
      const media = Math.min(10, Math.max(0, perfil + rng.decimal(-1.3, 1.3)));
      const frequencia = Math.min(100, Math.max(40, 70 + perfil * 3 + rng.decimal(-12, 8)));
      lista.push({
        id: `D-${i}-${quadrimestre}`,
        alunoId: `A-${1000 + i}`,
        aluno,
        curso,
        turma,
        turno,
        quadrimestre,
        media: Math.round(media * 10) / 10,
        frequencia: Math.round(frequencia),
      });
    }
  }
  return lista;
}

export const DESEMPENHOS: Desempenho[] = gerar();
