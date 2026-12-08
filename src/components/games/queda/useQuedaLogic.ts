"use client";

import { useCallback, useEffect, useState } from "react";
import type { QuedaEstadoDiario, QuedaState, ResultadoRodada } from "./types";
import { gerarRodadas } from "./rodadas";
import { normalizarTermo } from "@/games/content/termos";
import { randomSeed } from "@/utils/seeded-random";

const MAX_VIDAS = 3;

// Mesmo sistema de pontuação dos outros jogos: +10 por acerto (+ bônus por
// rapidez), -2 por resposta errada. Aqui a rapidez é medida pela altura da
// imagem no momento do acerto: quanto mais longe do chão, maior o bônus.
// `state.score` é interno e pode ficar negativo (débito de erros cometidos com
// 0 pontos, descontado dos próximos ganhos); a UI exibe max(0, score).
const POINTS_HIT = 10;
const POINTS_MISS = 2;

// Quanto tempo o feedback fica na tela antes da próxima imagem
const TRANSICAO_ACERTO_MS = 700;
const TRANSICAO_QUEDA_MS = 1400;

/** Bônus pela altura: `progresso` vai de 0 (topo) a 1 (chão). */
export function getFallBonus(progresso: number): number {
  if (progresso < 0.25) return 5;
  if (progresso < 0.5) return 3;
  if (progresso < 0.75) return 1;
  return 0;
}

export function createInitialState(seed: number): QuedaState {
  return {
    rodadas: gerarRodadas(seed),
    atual: 0,
    resultados: [],
    vidas: MAX_VIDAS,
    maxVidas: MAX_VIDAS,
    erros: 0,
    status: "pronto",
    score: 0,
    lastGain: null,
    transicao: null,
    startedAt: Date.now(),
    finishedAt: null,
  };
}

// Encerra a rodada atual com `tipo` e decide se a partida acabou.
function encerrarRodada(
  prev: QuedaState,
  tipo: ResultadoRodada,
  extra: Partial<QuedaState>,
): QuedaState {
  const resultados = [...prev.resultados, tipo];
  const vidas = prev.vidas - (tipo === "queda" ? 1 : 0);
  const status =
    vidas <= 0
      ? "lost"
      : resultados.length >= prev.rodadas.length
        ? "won"
        : "playing";
  return {
    ...prev,
    ...extra,
    resultados,
    vidas,
    status,
    atual: prev.atual + 1,
    transicao:
      status === "playing"
        ? { tipo, display: prev.rodadas[prev.atual].display }
        : null,
    finishedAt: status !== "playing" ? Date.now() : null,
  };
}

/**
 * Confere a resposta digitada contra a imagem que está caindo.
 * `progresso` é a altura atual da imagem (0 = topo, 1 = chão).
 */
export function aplicarResposta(
  prev: QuedaState,
  texto: string,
  progresso: number,
): QuedaState {
  if (prev.status !== "playing" || prev.transicao) return prev;
  const rodada = prev.rodadas[prev.atual];
  if (normalizarTermo(texto) === rodada.normalized) {
    const bonus = getFallBonus(progresso);
    return encerrarRodada(prev, "acerto", {
      score: prev.score + POINTS_HIT + bonus,
      lastGain: { points: POINTS_HIT, bonus },
    });
  }
  return {
    ...prev,
    erros: prev.erros + 1,
    score: prev.score - POINTS_MISS,
    lastGain: { points: -POINTS_MISS, bonus: 0 },
  };
}

/** A imagem atual tocou o chão. */
export function aplicarQueda(prev: QuedaState): QuedaState {
  if (prev.status !== "playing" || prev.transicao) return prev;
  return encerrarRodada(prev, "queda", { lastGain: null });
}

export function useQuedaLogic(seed: number, restored?: QuedaEstadoDiario) {
  const [state, setState] = useState<QuedaState>(() => {
    if (!restored) return createInitialState(seed);
    const now = Date.now();
    return {
      rodadas: restored.rodadas,
      atual: restored.resultados.length,
      resultados: restored.resultados,
      vidas: restored.vidas,
      maxVidas: MAX_VIDAS,
      erros: restored.erros,
      status: restored.status,
      score: restored.score,
      lastGain: null,
      transicao: null,
      startedAt: now - restored.elapsedMilliseconds,
      finishedAt: now,
    };
  });

  const iniciar = useCallback(() => {
    setState((prev) =>
      prev.status === "pronto"
        ? { ...prev, status: "playing", startedAt: Date.now() }
        : prev,
    );
  }, []);

  /** Quem chama percebe o acerto pela troca de `state.atual`. */
  const responder = useCallback((texto: string, progresso: number) => {
    setState((prev) => aplicarResposta(prev, texto, progresso));
  }, []);

  const registrarQueda = useCallback(() => {
    setState(aplicarQueda);
  }, []);

  // Depois do feedback, libera a próxima imagem
  useEffect(() => {
    if (!state.transicao) return;
    const espera =
      state.transicao.tipo === "acerto"
        ? TRANSICAO_ACERTO_MS
        : TRANSICAO_QUEDA_MS;
    const timer = setTimeout(
      () => setState((prev) => ({ ...prev, transicao: null })),
      espera,
    );
    return () => clearTimeout(timer);
  }, [state.transicao]);

  const restart = useCallback(() => {
    setState(createInitialState(randomSeed()));
  }, []);

  return { state, iniciar, responder, registrarQueda, restart };
}
