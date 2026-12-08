import type { Board, Cell, PlacedWord, SelectionDirection } from "./types";

/**
 * Retorna a direção normalizada entre duas células adjacentes na mesma reta
 * (horizontal, vertical ou diagonal). Retorna null se as células não estão
 * alinhadas em uma das 8 direções válidas.
 */
export function getDirection(from: Cell, to: Cell): SelectionDirection | null {
  const dr = Math.sign(to.row - from.row);
  const dc = Math.sign(to.col - from.col);

  if (dr === 0 && dc === 1) return "right";
  if (dr === 0 && dc === -1) return "left";
  if (dr === 1 && dc === 0) return "down";
  if (dr === -1 && dc === 0) return "up";
  if (dr === 1 && dc === 1) return "down-right";
  if (dr === -1 && dc === -1) return "up-left";
  if (dr === 1 && dc === -1) return "down-left";
  if (dr === -1 && dc === 1) return "up-right";
  return null;
}

const DIRECTION_DELTAS: Record<SelectionDirection, Cell> = {
  right: { row: 0, col: 1 },
  left: { row: 0, col: -1 },
  down: { row: 1, col: 0 },
  up: { row: -1, col: 0 },
  "down-right": { row: 1, col: 1 },
  "up-left": { row: -1, col: -1 },
  "down-left": { row: 1, col: -1 },
  "up-right": { row: -1, col: 1 },
};

/**
 * Gera a lista de células em linha reta entre `start` e `end` (inclusive).
 * Retorna [] se as duas células não formam uma linha reta válida (8 direções).
 */
export function getCellsBetween(start: Cell, end: Cell): Cell[] {
  const dRow = end.row - start.row;
  const dCol = end.col - start.col;

  const isStraight =
    dRow === 0 || dCol === 0 || Math.abs(dRow) === Math.abs(dCol);
  if (!isStraight) return [];

  const steps = Math.max(Math.abs(dRow), Math.abs(dCol));
  const stepRow = Math.sign(dRow);
  const stepCol = Math.sign(dCol);

  const cells: Cell[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push({ row: start.row + stepRow * i, col: start.col + stepCol * i });
  }
  return cells;
}

function pathsMatch(a: Cell[], b: Cell[]): boolean {
  if (a.length !== b.length) return false;
  const forward = a.every((c, i) => c.row === b[i].row && c.col === b[i].col);
  if (forward) return true;
  const reversed = [...b].reverse();
  return a.every((c, i) => c.row === reversed[i].row && c.col === reversed[i].col);
}

/**
 * Verifica se a seleção do jogador (lista de células) corresponde a alguma
 * palavra ainda não encontrada na cartela. A seleção pode estar em qualquer
 * sentido (do início ao fim da palavra ou o inverso).
 */
export function matchSelection(
  board: Board,
  selection: Cell[],
  alreadyFoundIds: Set<string>
): PlacedWord | null {
  if (selection.length < 2) return null;

  for (const word of board.words) {
    if (alreadyFoundIds.has(word.normalized)) continue;
    if (pathsMatch(word.path, selection)) return word;
  }
  return null;
}


export function isBoardComplete(
  board: Board,
  foundWordIds: Set<string>
): boolean {
  return board.words.every((w) => foundWordIds.has(w.normalized));
}

export { DIRECTION_DELTAS };
