// src/games/daily/ofensiva.ts
//
// Regras puras de atualização do progresso diário (ofensiva = dias seguidos
// concluindo o desafio). Separadas do acesso ao banco para serem testáveis.

import { diaAnterior } from "./dia";

/** Linha atual de progresso_jogo de uma pessoa em um jogo (se existir). */
export interface ProgressoAnterior {
  /** Último dia jogado (YYYY-MM-DD) */
  ultimaData: string;
  maiorPontuacao: number;
  melhorTempoMilissegundos: number | null;
  ofensivaAtual: number;
  maiorOfensiva: number;
}

export interface ResultadoDaPartida {
  pontuacao: number;
  tempoMilissegundos: number;
  /** Em jogos que podem terminar em derrota (forca). Derrota não vale tempo. */
  venceu: boolean;
  estadoDiario: unknown;
}

/** Valores que devem ser gravados em progresso_jogo após o desafio de `hoje`. */
export interface ProgressoNovo {
  ultimaData: string;
  maiorPontuacao: number;
  melhorTempoMilissegundos: number | null;
  tempoDiarioMilissegundos: number;
  venceuDiario: boolean;
  estadoDiario: unknown;
  pontuacaoDiaria: number;
  ofensivaAtual: number;
  maiorOfensiva: number;
  novoRecorde: boolean;
}

/**
 * Calcula o novo estado. Retorna null se o desafio de `hoje` já foi concluído
 * (um desafio por dia).
 *
 * - ofensiva: +1 se o último dia jogado foi ontem; senão recomeça em 1.
 *   Concluir o desafio conta, mesmo numa derrota (a forca pode terminar assim).
 * - maior pontuação / melhor tempo: só melhoram. O tempo só vale em vitória.
 */
export function calcularProgresso(
  anterior: ProgressoAnterior | null,
  hoje: string,
  resultado: ResultadoDaPartida,
): ProgressoNovo | null {
  if (anterior && anterior.ultimaData === hoje) return null;

  const continuouSequencia =
    anterior !== null && anterior.ultimaData === diaAnterior(hoje);
  const ofensivaAtual = continuouSequencia ? anterior.ofensivaAtual + 1 : 1;
  const maiorOfensiva = Math.max(anterior?.maiorOfensiva ?? 0, ofensivaAtual);

  const maiorPontuacaoAnterior = anterior?.maiorPontuacao ?? 0;
  const maiorPontuacao = Math.max(maiorPontuacaoAnterior, resultado.pontuacao);

  const tempoAnterior = anterior?.melhorTempoMilissegundos ?? null;
  let melhorTempoMilissegundos = tempoAnterior;
  if (resultado.venceu) {
    melhorTempoMilissegundos =
      tempoAnterior === null
        ? resultado.tempoMilissegundos
        : Math.min(tempoAnterior, resultado.tempoMilissegundos);
  }

  return {
    ultimaData: hoje,
    maiorPontuacao,
    melhorTempoMilissegundos,
    tempoDiarioMilissegundos: resultado.tempoMilissegundos,
    venceuDiario: resultado.venceu,
    estadoDiario: resultado.estadoDiario,
    pontuacaoDiaria: resultado.pontuacao,
    ofensivaAtual,
    maiorOfensiva,
    // Só é "novo recorde" se já havia um recorde a superar.
    novoRecorde: anterior !== null && resultado.pontuacao > maiorPontuacaoAnterior,
  };
}

/**
 * Ofensiva que deve ser EXIBIDA hoje: se o último desafio não foi hoje nem
 * ontem, a sequência já foi quebrada (o valor salvo está defasado).
 */
export function ofensivaEfetiva(
  ultimaData: string | null,
  ofensivaSalva: number,
  hoje: string,
): number {
  if (!ultimaData) return 0;
  if (ultimaData === hoje || ultimaData === diaAnterior(hoje)) return ofensivaSalva;
  return 0;
}
