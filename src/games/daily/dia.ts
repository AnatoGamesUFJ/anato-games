// src/games/daily/dia.ts
//
// Datas do desafio diário. Funções puras (sem I/O), válidas no servidor e no
// cliente. O "dia" é sempre o dia civil em America/Sao_Paulo, no formato
// YYYY-MM-DD — o mesmo formato salvo em progresso_jogo.ultima_data_jogada.
// A decisão de qual é "hoje" deve ser tomada no SERVIDOR, nunca pelo relógio
// do cliente.

import { hashSeed } from "@/utils/seeded-random";

/** Fuso do desafio: o dia vira à meia-noite de Brasília. */
export const FUSO_DESAFIO = "America/Sao_Paulo";

/**
 * Data de referência (dia 0). NÃO ALTERE depois de lançado: muda o desafio
 * de todos os dias.
 */
export const DIA_ZERO = "2026-01-01";

const MS_POR_DIA = 86_400_000;

const formatadorDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_DESAFIO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Dia civil (YYYY-MM-DD) de um instante, no fuso de São Paulo. */
export function diaEmSaoPaulo(instante: Date = new Date()): string {
  return formatadorDia.format(instante);
}

function utcDoDia(dia: string): number {
  const [ano, mes, d] = dia.split("-").map(Number);
  return Date.UTC(ano, mes - 1, d);
}

/** Quantos dias se passaram desde DIA_ZERO (pode ser negativo antes dele). */
export function numeroDoDia(dia: string): number {
  return Math.round((utcDoDia(dia) - utcDoDia(DIA_ZERO)) / MS_POR_DIA);
}

/** Dia imediatamente anterior (YYYY-MM-DD). */
export function diaAnterior(dia: string): string {
  return new Date(utcDoDia(dia) - MS_POR_DIA).toISOString().slice(0, 10);
}

/**
 * Instante (ms UTC) em que o próximo desafio começa: 00:00 do dia seguinte em
 * Brasília. O Brasil não tem horário de verão desde 2019, então o fuso é
 * fixo em UTC-3.
 */
export function proximaViradaEmMs(dia: string): number {
  return utcDoDia(dia) + MS_POR_DIA + 3 * 3_600_000;
}

/**
 * Semente do conteúdo do desafio de um jogo num dia. Mistura o slug para que
 * jogos diferentes não usem a mesma sequência no mesmo dia.
 */
export function seedDoDia(slug: string, numero: number): number {
  return hashSeed(`${slug}:${numero}`);
}
