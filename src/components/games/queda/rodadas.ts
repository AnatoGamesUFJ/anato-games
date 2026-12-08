import type { QuedaRodada } from "./types";
import { TERMOS, normalizarTermo } from "@/games/content/termos";
import { createRng } from "@/utils/seeded-random";

export const TOTAL_RODADAS = 10;

// A primeira imagem leva 15 s para cair; cada rodada seguinte é 0,9 s mais
// rápida, até o mínimo de 7 s. Nomes longos ("Processo Estiloide da Ulna")
// precisam caber nesse tempo mesmo digitando no celular.
const DURACAO_INICIAL_MS = 15_000;
const REDUCAO_POR_RODADA_MS = 900;
const DURACAO_MINIMA_MS = 7_000;

export function duracaoDaRodada(indice: number): number {
  return Math.max(
    DURACAO_MINIMA_MS,
    DURACAO_INICIAL_MS - indice * REDUCAO_POR_RODADA_MS,
  );
}

/**
 * Sequência de imagens da partida, derivada da semente: no diário a semente
 * vem do dia, então todo mundo recebe as mesmas imagens, na mesma ordem e
 * nas mesmas posições.
 */
export function gerarRodadas(seed: number): QuedaRodada[] {
  const rng = createRng(seed);
  return rng
    .shuffle(TERMOS)
    .slice(0, TOTAL_RODADAS)
    .map((termo, indice) => ({
      id: termo.id,
      display: termo.display,
      normalized: normalizarTermo(termo.display),
      dica: termo.dica,
      imagem: termo.imagem,
      duracaoMs: duracaoDaRodada(indice),
      x: rng.next(),
    }));
}
