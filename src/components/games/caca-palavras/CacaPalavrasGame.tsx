// components/games/caca-palavras/CacaPalavrasGame.tsx
//
// Entry point do jogo — é este componente que src/games/registry.ts importa.
// Renomeado do WordSearchGame.tsx original do pacote isolado; a única
// diferença de conteúdo é a adição do botão "Voltar à estante" (mesmo
// padrão de goToStart usado no MemoriaGame) e o import do CSS renomeado.

"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { Timer, Trophy } from "lucide-react";
import GameHeader from "@/components/shell/GameHeader";
import { generateBoard } from "./generateBoard";
import { randomSeed } from "@/utils/seeded-random";
import { formatTime } from "@/utils/format-time";
import type { Board, CacaPalavrasEstadoDiario, Cell } from "./types";
import { getCellsBetween, isBoardComplete, matchSelection } from "./gridUtils";
import "./CacaPalavrasGame.css";
import type { GameProps } from "@/games/modes";
import { usePartidaMetrica } from "@/lib/metricas/usePartidaMetrica";
import { termoIdPorNormalizado } from "@/games/content/termos";
import {
  DailyResultModal,
  useDailySubmission,
} from "@/components/games/DailyResultModal";

// Mesmo sistema de pontuação do jogo da memória:
// +10 por palavra encontrada, -2 por seleção errada. Erros com 0 pontos ficam
// como débito e são descontados dos próximos ganhos (exibição mínima 0).
const POINTS_HIT = 10;
const POINTS_MISS = 2;

// Bônus por rapidez, conforme o tempo (em segundos) do cronômetro
// no momento em que a palavra é encontrada.
function getTimeBonus(seconds: number): number {
  if (seconds < 30) return 5;
  if (seconds < 60) return 3;
  if (seconds < 120) return 1;
  return 0;
}

// Descobre qual célula está sob um ponto da tela. Necessário para o toque:
// no touch o navegador "prende" o ponteiro à célula inicial, então
// onPointerEnter não dispara nas outras células durante o arraste.
function cellFromPoint(x: number, y: number): Cell | null {
  const el = document.elementFromPoint(x, y);
  const cellEl = el?.closest<HTMLElement>("[data-row][data-col]");
  if (!cellEl) return null;
  const row = Number(cellEl.dataset.row);
  const col = Number(cellEl.dataset.col);
  if (Number.isNaN(row) || Number.isNaN(col)) return null;
  return { row, col };
}

function cellKey(c: Cell): string {
  return `${c.row}-${c.col}`;
}

export default function CacaPalavrasGame({
  modo,
  seed,
  daily,
  onPlayAgain,
  dailyState,
}: GameProps) {
  const router = useRouter();
  const restored = modo === "diario" ? parseCacaState(dailyState) : undefined;
  const [board] = useState<Board>(() => generateBoard(seed ?? randomSeed()));
  const [foundWordIds, setFoundWordIds] = useState<Set<string>>(
    () => new Set(restored?.foundWordIds ?? []),
  );
  const [dragStart, setDragStart] = useState<Cell | null>(null);
  const [dragEnd, setDragEnd] = useState<Cell | null>(null);
  const [lastResult, setLastResult] = useState<"hit" | "miss" | null>(null);
  // Pontuação interna: pode ficar negativa para guardar os erros cometidos
  // enquanto o jogador está com 0 pontos; o débito é descontado dos próximos
  // ganhos. O valor exibido nunca fica abaixo de 0.
  const [rawScore, setScore] = useState(restored?.score ?? 0);
  const score = Math.max(0, rawScore);
  const [elapsedMilliseconds, setElapsedMilliseconds] = useState(
    restored?.elapsedMilliseconds ?? 0,
  );
  const [lastBonus, setLastBonus] = useState(0);
  const startedAtRef = useRef<number>(
    Date.now() - (restored?.elapsedMilliseconds ?? 0),
  );
  const isDraggingRef = useRef(false);
  const dailySubmit = useDailySubmission("caca-palavras", daily?.dia);
  const snapshot = {
    versao: 1 as const,
    jogo: "caca-palavras" as const,
    foundWordIds: [...foundWordIds],
    score,
    elapsedMilliseconds,
  };

  const currentSelection = useMemo(() => {
    if (!dragStart || !dragEnd) return [];
    return getCellsBetween(dragStart, dragEnd);
  }, [dragStart, dragEnd]);

  const foundCellKeys = useMemo(() => {
    const keys = new Set<string>();
    board.words.forEach((w) => {
      if (foundWordIds.has(w.normalized)) {
        w.path.forEach((c) => keys.add(cellKey(c)));
      }
    });
    return keys;
  }, [board, foundWordIds]);

  const complete = isBoardComplete(board, foundWordIds);
  useEffect(() => {
    if (modo === "diario" && complete && !restored) {
      void dailySubmit.enviar(score, elapsedMilliseconds, true, snapshot);
    }
  }, [
    modo,
    complete,
    score,
    elapsedMilliseconds,
    dailySubmit.enviar,
    restored,
    foundWordIds,
  ]);

  // ---- Métricas (lib/metricas/usePartidaMetrica.ts) ---------------------
  // Acerto = palavra encontrada (tempo desde o início). Seleções erradas não
  // dá para atribuir a um termo, então vão só como contagem em `detalhes`.
  const metrica = usePartidaMetrica("caca-palavras", modo);
  const selecoesErradas = useRef(0);
  useEffect(() => {
    if (restored) return;
    metrica.iniciar();
    metrica.apresentar(
      board.words
        .map((w) => termoIdPorNormalizado(w.normalized))
        .filter((id): id is string => Boolean(id)),
    );
  }, [restored, metrica, board]);
  useEffect(() => {
    if (restored) return;
    for (const normalizado of foundWordIds) {
      const id = termoIdPorNormalizado(normalizado);
      if (id) metrica.acerto(id);
    }
  }, [restored, metrica, foundWordIds]);
  useEffect(() => {
    if (restored || !complete) return;
    metrica.detalhes({ selecoesErradas: selecoesErradas.current });
    metrica.finalizar({ pontuacao: score, venceu: true, tempoJogoMs: elapsedMilliseconds });
  }, [restored, complete, metrica, score, elapsedMilliseconds]);

  // Cronômetro: conta para cima e para quando todas as palavras são achadas.
  useEffect(() => {
    if (complete) return;
    const timer = setInterval(() => {
      setElapsedMilliseconds(Date.now() - startedAtRef.current);
    }, 1000);
    return () => clearInterval(timer);
  }, [complete]);

  const handlePointerDown = useCallback(
    (cell: Cell) => {
      if (restored) return;
      isDraggingRef.current = true;
      setDragStart(cell);
      setDragEnd(cell);
      setLastResult(null);
    },
    [restored],
  );

  const handleGridPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const cell = cellFromPoint(e.clientX, e.clientY);
      if (cell) handlePointerDown(cell);
    },
    [handlePointerDown],
  );

  const handleGridPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (restored || !isDraggingRef.current) return;
      const cell = cellFromPoint(e.clientX, e.clientY);
      if (!cell) return;
      setDragEnd((prev) =>
        prev && prev.row === cell.row && prev.col === cell.col ? prev : cell,
      );
    },
    [restored],
  );

  const finishSelection = useCallback(() => {
    if (restored) return;
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    if (dragStart && dragEnd) {
      const selection = getCellsBetween(dragStart, dragEnd);
      const match = matchSelection(board, selection, foundWordIds);
      if (match) {
        const next = new Set(foundWordIds);
        next.add(match.normalized);
        setFoundWordIds(next);
        const elapsedNow = Date.now() - startedAtRef.current;
        const seconds = Math.floor(elapsedNow / 1000);
        const bonus = getTimeBonus(seconds);
        setElapsedMilliseconds(elapsedNow);
        setLastBonus(bonus);
        setScore((s) => s + POINTS_HIT + bonus);
        setLastResult("hit");
      } else if (selection.length > 1) {
        selecoesErradas.current += 1;
        metrica.detalhes({ selecoesErradas: selecoesErradas.current });
        setScore((s) => s - POINTS_MISS);
        setLastResult("miss");
      }
    }

    setDragStart(null);
    setDragEnd(null);
  }, [board, dragStart, dragEnd, foundWordIds, restored, metrica]);

  const goToStart = useCallback(() => {
    router.push("/");
  }, [router]);

  const grid = board.rows.map((row) => row.split(""));
  const total = board.words.length;
  const foundCount = foundWordIds.size;

  return (
    <div
      className="game-grid-background wsg-container"
      onPointerUp={finishSelection}
      onPointerCancel={finishSelection}
      onPointerLeave={finishSelection}
    >
      <GameHeader
        title="Caça-palavras: Anatomia"
        onBack={goToStart}
        stats={[
          {
            icon: Timer,
            value: formatTime(Math.floor(elapsedMilliseconds / 1000)),
            label: "Tempo decorrido",
          },
          {
            icon: Trophy,
            value: score,
            label: "Pontuação",
            iconClassName: "text-gold",
          },
        ]}
        info={`${foundCount} / ${total} peças encontradas`}
      />

      <div className="wsg-layout">
        <div
          className="wsg-grid"
          style={{
            gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))`,
          }}
          onPointerDown={handleGridPointerDown}
          onPointerMove={handleGridPointerMove}
        >
          {grid.map((row, r) =>
            row.map((letter, c) => {
              const key = cellKey({ row: r, col: c });
              const isFound = foundCellKeys.has(key);
              const isSelected = currentSelection.some(
                (s) => cellKey(s) === key,
              );
              return (
                <span
                  key={key}
                  className={
                    "wsg-cell" +
                    (isFound ? " wsg-cell--found" : "") +
                    (isSelected ? " wsg-cell--selected" : "")
                  }
                  data-row={r}
                  data-col={c}
                >
                  {letter}
                </span>
              );
            }),
          )}
        </div>

        <aside className="wsg-word-list">
          <h3>Encontre:</h3>
          <ul>
            {board.words.map((w) => (
              <li
                key={w.normalized}
                className={
                  foundWordIds.has(w.normalized) ? "wsg-word--found" : ""
                }
              >
                {w.display}
              </li>
            ))}
          </ul>
          {/* Altura reservada: o feedback aparece sem empurrar a grade */}
          <div className="wsg-feedback-slot">
            {lastResult === "hit" && !complete && (
              <p className="wsg-feedback wsg-feedback--win">
                +{POINTS_HIT}
                {lastBonus > 0 ? ` +${lastBonus} de bônus` : ""}
              </p>
            )}
            {lastResult === "miss" && (
              <p className="wsg-feedback wsg-feedback--miss">
                Não é essa combinação, tente novamente.
              </p>
            )}
            {complete && modo === "treino" && (
              <p className="wsg-feedback wsg-feedback--win">
                Parabéns! Você encontrou todas as peças com {score} pontos! 🎉
              </p>
            )}
          </div>
          {complete && modo === "treino" && onPlayAgain && (
            <button
              onClick={onPlayAgain}
              className="rounded-xl border px-4 py-2"
            >
              Jogar novamente
            </button>
          )}
        </aside>
      </div>
      <DailyResultModal
        jogo="caca-palavras"
        open={modo === "diario" && complete && !restored}
        score={score}
        elapsedMilliseconds={elapsedMilliseconds}
        won={true}
        resultado={dailySubmit.resultado}
        enviando={dailySubmit.enviando}
        onRetry={() => {
          dailySubmit.tentarNovamente();
          void dailySubmit.enviar(score, elapsedMilliseconds, true, snapshot);
        }}
      />
    </div>
  );
}

function parseCacaState(value: unknown): CacaPalavrasEstadoDiario | undefined {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (!value || typeof value !== "object") return undefined;
  const state = value as Partial<CacaPalavrasEstadoDiario>;
  if (
    state.versao !== 1 ||
    state.jogo !== "caca-palavras" ||
    !Array.isArray(state.foundWordIds) ||
    !state.foundWordIds.every((id) => typeof id === "string") ||
    !Number.isFinite(state.score) ||
    !Number.isFinite(state.elapsedMilliseconds)
  ) {
    return undefined;
  }
  return state as CacaPalavrasEstadoDiario;
}
