// src/games/modes.ts
//
// Modos de jogo e o contrato de props que TODO jogo do registry recebe.
//
//   - "diario": desafio do dia, igual para todo mundo (semente derivada do
//     dia). Uma partida por dia; o resultado é salvo em progresso_jogo.
//   - "treino": partida livre e aleatória. Não salva nada.

export type ModoJogo = "diario" | "treino";

export const MODOS: readonly ModoJogo[] = ["diario", "treino"];

export function isModoJogo(valor: string): valor is ModoJogo {
  return (MODOS as readonly string[]).includes(valor);
}

/** Identifica o desafio do dia que está sendo jogado. */
export interface DesafioDiario {
  /** Dia do desafio no formato YYYY-MM-DD (fuso America/Sao_Paulo) */
  dia: string;
  /** Dias desde a data de referência (ver games/daily/dia.ts) */
  numeroDoDia: number;
}

export interface GameProps {
  modo: ModoJogo;
  /** Semente do conteúdo da partida (diário: do dia; treino: aleatória) */
  seed: number;
  /** Presente apenas no modo diário */
  daily?: DesafioDiario;
  /** Presente apenas no treino: começa outra partida com conteúdo novo */
  onPlayAgain?: () => void;
  /** Snapshot terminal salvo do desafio diário, quando já concluído. */
  dailyState?: unknown;
}
