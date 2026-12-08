export interface Cell {
  row: number;
  col: number;
}

export interface PlacedWord {
  /** Texto exibido ao usuário (com acentos/espaços), ex: "Tubérculo Conóide" */
  display: string;
  /** Texto normalizado usado na grade (sem acentos/espaços), ex: "TUBERCULOCONOIDE" */
  normalized: string;
  /** Sequência de células (na ordem) que a palavra ocupa na grade */
  path: Cell[];
  /** Preenchido em tempo de execução quando o jogador encontra a palavra */
  found?: boolean;
}

export interface Board {
  id: string;
  size: number;
  /** `size` strings de `size` caracteres cada, representando a grade de letras */
  rows: string[];
  words: PlacedWord[];
}

export interface GameState {
  board: Board;
  foundWordIds: Set<string>;
  startedAt: number;
  finishedAt: number | null;
}

export interface CacaPalavrasEstadoDiario {
  versao: 1;
  jogo: "caca-palavras";
  foundWordIds: string[];
  score: number;
  elapsedMilliseconds: number;
}

export type SelectionDirection =
  | "right"
  | "left"
  | "down"
  | "up"
  | "down-right"
  | "up-left"
  | "down-left"
  | "up-right";
