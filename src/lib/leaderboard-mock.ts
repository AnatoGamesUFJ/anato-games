// src/lib/leaderboard-mock.ts
//
// Ranking de exemplo para o modo dev (NEXT_PUBLIC_MODO_DEV=true): permite
// ver e ajustar a tela do ranking sem banco nem jogadores reais.
//
// Determinístico por (período, jogo, dia): a lista não muda a cada recarga.
// As mesmas pessoas aparecem em vários jogos, então o ranking geral soma de
// forma coerente. Cada jogo tem um empate proposital para exibir "Empatado",
// e "Você" (ID_EXEMPLO_LOGADO) faz o papel de quem está logado.

import { GAMES_META } from "@/games/meta";
import {
  classificar,
  type EntradaClassificada,
  type EntradaRanking,
} from "@/games/daily/ranking";
import { createRng, hashSeed } from "@/utils/seeded-random";

/** pessoaId de "Você" no ranking de exemplo. */
export const ID_EXEMPLO_LOGADO = "mock-voce";

const NOMES = [
  "Ana", "Bruno", "Carla", "Diego", "Eduarda", "Felipe", "Gabriela",
  "Heitor", "Isabela", "João", "Larissa", "Mateus", "Natália", "Otávio",
  "Paula", "Rafael", "Sofia", "Thiago",
];

// Chance de cada pessoa ter vencido o desafio de um jogo no dia (hoje) ou
// de já ter jogado aquele jogo alguma vez (todos os tempos)
const CHANCE = { hoje: 0.7, sempre: 0.9 } as const;

type Periodo = keyof typeof CHANCE;

function entradasDoJogo(
  jogo: string,
  periodo: Periodo,
  dia: string,
): EntradaRanking[] {
  const rng = createRng(hashSeed(`mock:${periodo}:${jogo}:${dia}`));
  // Recordes são o melhor de muitos dias, então começam mais altos
  const base = periodo === "sempre" ? 120 : 60;
  const pessoas = [
    ...NOMES.map((nome) => ({ id: `mock-${nome}`, nome })),
    { id: ID_EXEMPLO_LOGADO, nome: "Você" },
  ];
  const entradas = pessoas
    .filter((p) => p.id === ID_EXEMPLO_LOGADO || rng.next() < CHANCE[periodo])
    .map((p) => ({
      pessoaId: p.id,
      nome: p.nome,
      // "Você" pontua menos, para aparecer fora do top 5 (caso do rodapé)
      pontuacao:
        p.id === ID_EXEMPLO_LOGADO ? base + rng.int(30) : base + rng.int(121),
      tempoMilissegundos: 40_000 + rng.int(220_000),
    }));
  // Empate: a segunda pessoa repete pontos e tempo da primeira
  if (entradas.length >= 2) {
    entradas[1] = {
      ...entradas[1],
      pontuacao: entradas[0].pontuacao,
      tempoMilissegundos: entradas[0].tempoMilissegundos,
    };
  }
  return entradas;
}

/** Ranking de exemplo de um jogo (`jogo` = slug) ou geral (`jogo` = null). */
export function rankingDeExemplo(
  jogo: string | null,
  periodo: Periodo,
  dia: string,
): EntradaClassificada[] {
  if (jogo !== null) return classificar(entradasDoJogo(jogo, periodo, dia));

  type Soma = EntradaRanking & { tempoMilissegundos: number; jogos: number };
  const porPessoa = new Map<string, Soma>();
  for (const { slug } of GAMES_META) {
    for (const e of entradasDoJogo(slug, periodo, dia)) {
      const soma: Soma = porPessoa.get(e.pessoaId) ?? {
        ...e,
        pontuacao: 0,
        tempoMilissegundos: 0,
        jogos: 0,
      };
      soma.pontuacao += e.pontuacao;
      soma.tempoMilissegundos += e.tempoMilissegundos ?? 0;
      soma.jogos += 1;
      porPessoa.set(e.pessoaId, soma);
    }
  }
  return classificar([...porPessoa.values()]);
}
