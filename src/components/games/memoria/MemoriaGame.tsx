// components/games/memoria/MemoriaGame.tsx
// Renomeado de components/screens/GamePage.tsx.
//
// Uma única tela (GameScreen) cobre todo o jogo: memorização, partida e nível
// concluído (painel sobre o tabuleiro). Assim o header e a sub-barra
// permanecem visíveis o tempo todo, sem "trocar de tela" ao vencer.

"use client";

import GameScreen from "./GameScreen";
import { useGameLogic } from "./useGameLogic";
import { getStoredPlayerName } from "@/utils/player-storage";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import type { GameProps } from "@/games/modes";
import { DailyResultModal, useDailySubmission } from "@/components/games/DailyResultModal";
import { GameStatus, type MemoriaEstadoDiario } from "./types";
import { usePartidaMetrica } from "@/lib/metricas/usePartidaMetrica";

const MemoriaGame: React.FC<GameProps> = ({ modo, seed, daily, dailyState }) => {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("Jogador");
  const restored = modo === "diario" ? parseMemoriaState(dailyState) : undefined;
  // Métricas (lib/metricas/usePartidaMetrica.ts): cada par virado conta como
  // acerto do termo, ou como erro dos dois termos quando não formam par.
  const metrica = usePartidaMetrica("memoria", modo);
  const aoComparar = useCallback(
    (a: string, b: string, formamPar: boolean) => {
      if (formamPar) metrica.acerto(a);
      else {
        metrica.erro(a);
        metrica.erro(b);
      }
    },
    [metrica],
  );
  const {
    gameStatus,
    setPlayerName: setGamePlayerName,
    currentLevelIndex,
    score,
    elapsedMilliseconds,
    cards,
    currentLevelConfig,
    isFlippingDisabled,
    maxLevel,
    nextLevel,
    handleCardClick,
  } = useGameLogic("Jogador", true, seed, restored, aoComparar);
  const dailySubmit = useDailySubmission("memoria", daily?.dia);
  useEffect(() => {
    if (modo === "diario" && gameStatus === GameStatus.FinalWin && !restored) {
      void dailySubmit.enviar(score, elapsedMilliseconds, true, {
        versao: 1,
        jogo: "memoria",
        nivelFinal: currentLevelIndex,
        matchedCardIds: cards.filter((card) => card.isMatched).map((card) => card.id),
        score,
        elapsedMilliseconds,
      });
    }
  }, [modo, gameStatus, score, elapsedMilliseconds, dailySubmit.enviar, restored, currentLevelIndex, cards]);
  useEffect(() => {
    if (restored) return;
    metrica.iniciar();
    metrica.apresentar([...new Set(cards.map((card) => card.pieceKey))]);
    metrica.detalhes({ nivel: currentLevelIndex + 1 });
  }, [restored, metrica, cards, currentLevelIndex]);
  useEffect(() => {
    if (restored || gameStatus !== GameStatus.FinalWin) return;
    metrica.finalizar({ pontuacao: score, venceu: true, tempoJogoMs: elapsedMilliseconds });
  }, [restored, gameStatus, metrica, score, elapsedMilliseconds]);
  useEffect(() => {
    if (modo === "diario" && gameStatus === GameStatus.Win && currentLevelIndex + 1 === maxLevel) nextLevel();
  }, [modo, gameStatus, currentLevelIndex, maxLevel, nextLevel]);

  useEffect(() => {
    const storedPlayerName = getStoredPlayerName();
    if (!storedPlayerName) return;

    setDisplayName(storedPlayerName);
    setGamePlayerName(storedPlayerName);
  }, [setGamePlayerName]);

  const goToStart = useCallback(() => {
    router.push("/");
  }, [router]);

  return (
    <GameScreen
      playerName={displayName}
      gameStatus={gameStatus}
      currentLevelConfig={currentLevelConfig}
      elapsedMilliseconds={elapsedMilliseconds}
      score={score}
      cards={cards}
      isFlippingDisabled={isFlippingDisabled}
      isFinalLevel={currentLevelIndex + 1 === maxLevel}
      handleCardClick={handleCardClick}
      nextLevel={nextLevel}
      goToStart={goToStart}
      modo={modo}
      dailyRestored={Boolean(restored)}
      dailyResult={{ resultado: dailySubmit.resultado, enviando: dailySubmit.enviando, retry: () => { dailySubmit.tentarNovamente(); void dailySubmit.enviar(score, elapsedMilliseconds, true, { versao: 1, jogo: "memoria", nivelFinal: currentLevelIndex, matchedCardIds: cards.filter((card) => card.isMatched).map((card) => card.id), score, elapsedMilliseconds }); } }}
    />
  );
};

function parseMemoriaState(value: unknown): MemoriaEstadoDiario | undefined {
  if (typeof value === "string") {
    try { value = JSON.parse(value); } catch { return undefined; }
  }
  if (!value || typeof value !== "object") return undefined;
  const state = value as Partial<MemoriaEstadoDiario>;
  if (state.versao !== 1 || state.jogo !== "memoria" ||
      !Number.isInteger(state.nivelFinal) ||
      !Array.isArray(state.matchedCardIds) ||
      !state.matchedCardIds.every((id) => Number.isInteger(id)) ||
      !Number.isFinite(state.score) || !Number.isFinite(state.elapsedMilliseconds)) return undefined;
  return state as MemoriaEstadoDiario;
}

export default MemoriaGame;
