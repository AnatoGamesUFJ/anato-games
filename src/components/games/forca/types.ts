export interface HangmanWord {
  /** Texto exibido nas dicas e no resultado final, ex: "Tubérculo Conóide" */
  display: string;
  /** Texto normalizado (sem acento, maiúsculo) usado para comparar letras, ex: "TUBERCULOCONOIDE" */
  normalized: string;
}

export type LetterStatus = "correct" | "wrong" | "unused";

export interface GuessedLetter {
  letter: string;
  status: LetterStatus;
}

export type GameStatus = "playing" | "won" | "lost";

export interface HangmanState {
  word: HangmanWord;
  guessedLetters: GuessedLetter[];
  wrongCount: number;
  maxWrong: number;
  status: GameStatus;
  score: number;
  /** Pontos da última letra chutada (positivo = acerto, negativo = erro); null se ainda não houve chute */
  lastGain: { points: number; bonus: number } | null;
  startedAt: number;
  finishedAt: number | null;
}

export interface ForcaEstadoDiario {
  versao: 1;
  jogo: "forca";
  word: HangmanWord;
  guessedLetters: GuessedLetter[];
  wrongCount: number;
  status: "won" | "lost";
  score: number;
  elapsedMilliseconds: number;
}
