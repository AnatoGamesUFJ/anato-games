// components/games/caca-palavras/generateBoard.ts
//
// Gera uma cartela do caça-palavras a partir de uma SEMENTE.
//
// Garantia: mesma semente + mesmo catálogo de termos (src/games/content) +
// mesma versão deste algoritmo => cartela IDÊNTICA, letra por letra e na mesma
// ordem de palavras, em qualquer navegador ou no servidor.
//   - modo diário: a semente será derivada do dia (igual para todos);
//   - modo treino: semente aleatória (randomSeed) => cartelas praticamente
//     ilimitadas (2^32 sementes possíveis).
//
// Qualquer mudança neste arquivo ou no catálogo altera as cartelas geradas
// para todas as sementes.

import { TERMOS, normalizarTermo } from "@/games/content/termos";
import { createRng, deriveSeed, type Rng } from "@/utils/seeded-random";
import { DIRECTION_DELTAS } from "./gridUtils";
import type { Board, Cell, PlacedWord } from "./types";

/** Lado da grade (cabe a maior palavra do catálogo: 23 letras). */
export const BOARD_SIZE = 24;
/** Quantidade de palavras escondidas por cartela. */
const WORDS_PER_BOARD = 7;
/** Posições aleatórias testadas por direção ao encaixar uma palavra. */
const PLACEMENT_TRIES_PER_DIRECTION = 60;
/** Tentativas de cartela com sementes derivadas, caso um encaixe falhe. */
const MAX_BOARD_ATTEMPTS = 50;

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Ordem fixa (a ordem de inserção do objeto é determinística).
const DIRECTIONS: Cell[] = Object.values(DIRECTION_DELTAS);

type Grid = (string | null)[][];

interface WordEntry {
  display: string;
  normalized: string;
}

function tryPlace(grid: Grid, word: string, rng: Rng): Cell[] | null {
  for (const dir of rng.shuffle(DIRECTIONS)) {
    for (let attempt = 0; attempt < PLACEMENT_TRIES_PER_DIRECTION; attempt++) {
      const row = rng.int(BOARD_SIZE);
      const col = rng.int(BOARD_SIZE);
      const endRow = row + dir.row * (word.length - 1);
      const endCol = col + dir.col * (word.length - 1);
      if (
        endRow < 0 ||
        endRow >= BOARD_SIZE ||
        endCol < 0 ||
        endCol >= BOARD_SIZE
      ) {
        continue;
      }

      const path: Cell[] = [];
      let fits = true;
      for (let i = 0; i < word.length; i++) {
        const cell = { row: row + dir.row * i, col: col + dir.col * i };
        const existing = grid[cell.row][cell.col];
        if (existing !== null && existing !== word[i]) {
          fits = false;
          break;
        }
        path.push(cell);
      }
      if (!fits) continue;

      path.forEach((cell, i) => {
        grid[cell.row][cell.col] = word[i];
      });
      return path;
    }
  }
  return null;
}

function buildBoard(seed: number, attemptSeed: number): Board | null {
  const rng = createRng(attemptSeed);
  const grid: Grid = Array.from({ length: BOARD_SIZE }, () =>
    Array<string | null>(BOARD_SIZE).fill(null),
  );

  const entries: WordEntry[] = TERMOS.map((termo) => ({
    display: termo.display,
    normalized: normalizarTermo(termo.display),
  }));
  const subset = rng
    .shuffle(entries)
    .slice(0, Math.min(WORDS_PER_BOARD, entries.length));

  // Palavras mais longas primeiro (maior chance de encaixe).
  const ordered = [...subset].sort(
    (a, b) =>
      b.normalized.length - a.normalized.length ||
      (a.normalized < b.normalized ? -1 : 1),
  );

  const placed: PlacedWord[] = [];
  for (const entry of ordered) {
    const path = tryPlace(grid, entry.normalized, rng);
    if (!path) return null;
    placed.push({ display: entry.display, normalized: entry.normalized, path });
  }

  // Completa as células vazias com letras aleatórias (também pela semente).
  const rows = grid.map((row) =>
    row.map((cell) => cell ?? ALPHABET[rng.int(ALPHABET.length)]).join(""),
  );

  return {
    id: `seed-${seed >>> 0}`,
    size: BOARD_SIZE,
    rows,
    // Comparação por code unit (sem locale) para a ordem ser igual em todo ambiente.
    words: placed.sort((a, b) =>
      a.normalized < b.normalized ? -1 : a.normalized > b.normalized ? 1 : 0,
    ),
  };
}

/**
 * Gera a cartela da semente informada. Função pura: não usa Math.random.
 * Se um encaixe raro falhar, tenta sementes derivadas da original — também de
 * forma determinística, então o resultado continua sendo função da semente.
 */
export function generateBoard(seed: number): Board {
  for (let attempt = 0; attempt < MAX_BOARD_ATTEMPTS; attempt++) {
    const attemptSeed = attempt === 0 ? seed : deriveSeed(seed, attempt);
    const board = buildBoard(seed, attemptSeed);
    if (board) return board;
  }
  throw new Error(`Não foi possível gerar a cartela da semente ${seed}.`);
}
