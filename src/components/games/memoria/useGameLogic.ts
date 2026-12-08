// components/games/memoria/useGameLogic.ts
// Movido de src/hooks/useGameLogic.ts. Imports apontam para dentro da pasta
// do próprio jogo (./types).
//
// Tempo: o cronômetro é CRESCENTE (começa em 0) e ACUMULADO entre os níveis.
// Ele só corre enquanto o jogador pode jogar (status Playing): fica parado
// durante a memorização das cartas e quando um nível é concluído, e retoma
// de onde parou ao começar o nível seguinte. Não há mais limite de tempo,
// portanto não existe derrota por tempo.

import {
  ANATOMY_PAIRS,
  CardData,
  GameStatus,
  LEVEL_CONFIGS,
  LevelConfig,
  MemoriaEstadoDiario,
} from "./types";
import { createCards } from "@/utils/game-utils";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/** Tempo (ms) de memorização por par de cartas, no início de cada nível. */
const MEMORIZE_MS_PER_PAIR = 1200;

interface GameLogic {
  playerName: string;
  setPlayerName: (name: string) => void;
  gameStatus: GameStatus;
  currentLevelIndex: number;
  score: number;
  /** Milissegundos de jogo acumulados (crescente, atravessa os níveis) */
  elapsedMilliseconds: number;
  cards: CardData[];
  currentLevelConfig: LevelConfig;
  isFlippingDisabled: boolean;
  maxLevel: number;

  startGame: () => void;
  nextLevel: () => void;
  goToStart: () => void;
  handleCardClick: (id: number) => void;
}

export const useGameLogic = (
  initialPlayerName = "",
  autoStart = false,
  seed?: number,
  restored?: MemoriaEstadoDiario,
  /** Chamado a cada par virado (para as métricas): termos das 2 cartas e se formam par */
  aoComparar?: (termoA: string, termoB: string, formamPar: boolean) => void,
): GameLogic => {
  const aoCompararRef = useRef(aoComparar);
  useEffect(() => {
    aoCompararRef.current = aoComparar;
  }, [aoComparar]);

  const initialLevelIndex = 0;
  const initialLevelConfig = LEVEL_CONFIGS[initialLevelIndex];

  const [gameStatus, setGameStatus] = useState(
    restored ? GameStatus.FinalWin : autoStart ? GameStatus.InitialFlip : GameStatus.Start,
  );
  const [playerName, setPlayerName] = useState(initialPlayerName);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(
    restored?.nivelFinal ?? initialLevelIndex,
  );
  // Pontuação interna: pode ficar negativa para guardar os erros cometidos
  // enquanto o jogador está com 0 pontos. Esse débito é descontado dos
  // próximos ganhos. O valor exibido nunca fica abaixo de 0.
  const [rawScore, setScore] = useState(restored?.score ?? 0);
  const score = Math.max(0, rawScore);
  const [elapsedMilliseconds, setElapsedMilliseconds] = useState(
    restored?.elapsedMilliseconds ?? 0,
  );
  // Milissegundos já acumulados em períodos de jogo anteriores (sobrevive às
  // pausas entre níveis). Usa timestamps — e não "+1 por tick" — para não
  // perder tempo com a aba em segundo plano.
  const accumulatedMsRef = useRef(restored?.elapsedMilliseconds ?? 0);
  const [cards, setCards] = useState<CardData[]>(() => {
    if (!autoStart && !restored) return [];
    const config = LEVEL_CONFIGS[restored?.nivelFinal ?? initialLevelIndex];
    const matchedIds = new Set(restored?.matchedCardIds ?? []);
    return createCards(config, ANATOMY_PAIRS, seed).map((card) => ({
      ...card,
      isMatched: matchedIds.has(card.id),
      isFlipped: matchedIds.has(card.id),
    }));
  });
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [isFlippingDisabled, setIsFlippingDisabled] = useState(
    autoStart || Boolean(restored),
  );

  const maxLevel = LEVEL_CONFIGS.length;
  const currentLevelConfig = useMemo(
    () => LEVEL_CONFIGS[currentLevelIndex],
    [currentLevelIndex],
  );

  const initGame = useCallback(
    (levelIndex: number, keepProgress: boolean = false) => {
      const config = LEVEL_CONFIGS[levelIndex];
      if (!config) return;

      setCards(createCards(config, ANATOMY_PAIRS, seed));
      setFlippedCards([]);
      setCurrentLevelIndex(levelIndex);
      if (!keepProgress) {
        setScore(0);
        accumulatedMsRef.current = 0;
        setElapsedMilliseconds(0);
      }
      setGameStatus(GameStatus.InitialFlip);
      setIsFlippingDisabled(true);
    },
    [seed],
  );

  const startGame = useCallback(() => {
    if (playerName.trim()) {
      initGame(0);
    }
  }, [playerName, initGame]);

  const nextLevel = useCallback(() => {
    if (currentLevelIndex + 1 < maxLevel) {
      initGame(currentLevelIndex + 1, true);
    } else {
      setGameStatus(GameStatus.FinalWin);
    }
  }, [currentLevelIndex, maxLevel, initGame]);

  const goToStart = useCallback(() => {
    setGameStatus(GameStatus.Start);
    setPlayerName("");
    setScore(0);
    accumulatedMsRef.current = 0;
    setElapsedMilliseconds(0);
  }, []);

  const handleCardClick = useCallback(
    (id: number) => {
      if (
        gameStatus !== GameStatus.Playing ||
        isFlippingDisabled ||
        flippedCards.length === 2
      )
        return;

      const cardToFlip = cards.find((c) => c.id === id);
      if (!cardToFlip || cardToFlip.isFlipped || cardToFlip.isMatched) return;

      // Segunda carta do par: avisa as métricas aqui, fora do updater do
      // setState (o StrictMode chama updaters duas vezes em desenvolvimento)
      if (flippedCards.length === 1) {
        const primeira = cards.find((c) => c.id === flippedCards[0]);
        if (primeira && primeira.id !== id)
          aoCompararRef.current?.(
            primeira.pieceKey,
            cardToFlip.pieceKey,
            primeira.pieceKey === cardToFlip.pieceKey,
          );
      }

      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === id ? { ...card, isFlipped: true } : card,
        ),
      );

      setFlippedCards((prevFlipped) => {
        const newFlipped = [...prevFlipped, id];

        if (newFlipped.length === 2) {
          setIsFlippingDisabled(true);

          const [id1, id2] = newFlipped;
          const card1 = cards.find((c) => c.id === id1);
          const card2 = cards.find((c) => c.id === id2);

          if (card1?.pieceKey === card2?.pieceKey && id1 !== id2) {
            setTimeout(() => {
              setScore((s) => s + 10);
              setCards((prev) =>
                prev.map((card) =>
                  card.id === id1 || card.id === id2
                    ? { ...card, isMatched: true, isFlipped: true }
                    : card,
                ),
              );
              setFlippedCards([]);
              setIsFlippingDisabled(false);
            }, 1000);
          } else {
            setTimeout(() => {
              setScore((s) => s - 2);
              setCards((prev) =>
                prev.map((card) =>
                  card.id === id1 || card.id === id2
                    ? { ...card, isFlipped: false }
                    : card,
                ),
              );
              setFlippedCards([]);
              setIsFlippingDisabled(false);
            }, 1500);
          }
        }
        return newFlipped;
      });
    },
    [gameStatus, isFlippingDisabled, flippedCards, cards],
  );

  // Fase de memorização: mostra todas as cartas e as vira de volta depois.
  useEffect(() => {
    if (gameStatus === GameStatus.InitialFlip) {
      setCards((prevCards) =>
        prevCards.map((card) => ({ ...card, isFlipped: true })),
      );

      const initialFlipDuration =
        currentLevelConfig.pairs * MEMORIZE_MS_PER_PAIR;

      const flipBackTimer = setTimeout(() => {
        setCards((prevCards) =>
          prevCards.map((card) => ({ ...card, isFlipped: false })),
        );
        setIsFlippingDisabled(false);
        setGameStatus(GameStatus.Playing);
      }, initialFlipDuration);

      return () => clearTimeout(flipBackTimer);
    }
  }, [gameStatus, currentLevelConfig]);

  // Cronômetro crescente: corre só em Playing. Ao sair de Playing (nível
  // concluído) guarda o tempo acumulado; ao voltar, retoma dele.
  useEffect(() => {
    if (gameStatus !== GameStatus.Playing) return;

    const base = accumulatedMsRef.current;
    const startedAt = Date.now();

    const timer = setInterval(() => {
      setElapsedMilliseconds(base + Date.now() - startedAt);
    }, 250);

    return () => {
      clearInterval(timer);
      accumulatedMsRef.current = base + (Date.now() - startedAt);
      setElapsedMilliseconds(accumulatedMsRef.current);
    };
  }, [gameStatus]);

  useEffect(() => {
    if (gameStatus === GameStatus.Playing && cards.length > 0) {
      const allMatched = cards.every((card) => card.isMatched);
      if (allMatched) {
        setGameStatus(GameStatus.Win);
      }
    }
  }, [cards, gameStatus]);

  return {
    playerName,
    setPlayerName,
    gameStatus,
    currentLevelIndex,
    score,
    elapsedMilliseconds,
    cards,
    currentLevelConfig,
    isFlippingDisabled,
    maxLevel,

    startGame,
    nextLevel,
    goToStart,
    handleCardClick,
  };
};
