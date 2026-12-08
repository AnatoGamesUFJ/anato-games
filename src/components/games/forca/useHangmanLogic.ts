"use client";

import { useCallback, useState } from "react";
import type { ForcaEstadoDiario, GuessedLetter, HangmanState } from "./types";
import { getRandomWord, getSeededWord } from "./words";

const MAX_WRONG = 6; // acompanha os 6 estágios clássicos do desenho da forca

// Mesmo sistema de pontuação do caça-palavras:
// +10 por letra correta (+ bônus por rapidez), -2 por letra errada.
// `state.score` é interno e pode ficar negativo (débito de erros cometidos com
// 0 pontos, descontado dos próximos ganhos); a UI exibe max(0, score).
const POINTS_HIT = 10;
const POINTS_MISS = 2;

export function getTimeBonus(seconds: number): number {
  if (seconds < 30) return 5;
  if (seconds < 60) return 3;
  if (seconds < 120) return 1;
  return 0;
}

function normalizeLetter(letter: string): string {
  return letter
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function createInitialState(seed?: number): HangmanState {
  return {
    word: seed === undefined ? getRandomWord() : getSeededWord(seed),
    guessedLetters: [],
    wrongCount: 0,
    maxWrong: MAX_WRONG,
    status: "playing",
    score: 0,
    lastGain: null,
    startedAt: Date.now(),
    finishedAt: null,
  };
}

export function useHangmanLogic(seed?: number, restored?: ForcaEstadoDiario) {
  const [state, setState] = useState<HangmanState>(() => {
    if (!restored) return createInitialState(seed);
    const now = Date.now();
    return {
      word: restored.word,
      guessedLetters: restored.guessedLetters,
      wrongCount: restored.wrongCount,
      maxWrong: MAX_WRONG,
      status: restored.status,
      score: restored.score,
      lastGain: null,
      startedAt: now - restored.elapsedMilliseconds,
      finishedAt: now,
    };
  });

  const guessLetter = useCallback((rawLetter: string) => {
    setState((prev) => {
      if (prev.status !== "playing") return prev;

      const letter = normalizeLetter(rawLetter);
      const alreadyGuessed = prev.guessedLetters.some(
        (g) => g.letter === letter,
      );
      if (alreadyGuessed) return prev;

      const isCorrect = prev.word.normalized.includes(letter);

      const guessedLetters: GuessedLetter[] = [
        ...prev.guessedLetters,
        { letter, status: isCorrect ? "correct" : "wrong" },
      ];

      const wrongCount = prev.wrongCount + (isCorrect ? 0 : 1);

      const uniqueWordLetters = new Set(prev.word.normalized.split(""));
      const correctLetters = new Set(
        guessedLetters
          .filter((g) => g.status === "correct")
          .map((g) => g.letter),
      );
      const hasWon = [...uniqueWordLetters].every((l) => correctLetters.has(l));
      const hasLost = wrongCount >= prev.maxWrong;

      const status = hasWon ? "won" : hasLost ? "lost" : "playing";

      const seconds = Math.floor((Date.now() - prev.startedAt) / 1000);
      const bonus = isCorrect ? getTimeBonus(seconds) : 0;
      const score = isCorrect
        ? prev.score + POINTS_HIT + bonus
        : prev.score - POINTS_MISS;
      const lastGain = isCorrect
        ? { points: POINTS_HIT, bonus }
        : { points: -POINTS_MISS, bonus: 0 };

      return {
        ...prev,
        guessedLetters,
        wrongCount,
        status,
        score,
        lastGain,
        finishedAt: status !== "playing" ? Date.now() : null,
      };
    });
  }, []);

  const restart = useCallback((prevNormalized?: string) => {
    setState(() => ({
      ...createInitialState(),
      word: getRandomWord(prevNormalized),
    }));
  }, []);

  return { state, guessLetter, restart };
}
