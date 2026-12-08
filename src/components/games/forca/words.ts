import type { HangmanWord } from "./types";
import { TERMOS, normalizarTermo } from "@/games/content/termos";

/**
 * Banco de palavras da forca anatômica, derivado do catálogo único
 * (src/games/content/termos.ts) — o mesmo usado pela memória e pelo
 * caça-palavras. Só entram termos que possuem imagem.
 */
export const WORDS: HangmanWord[] = TERMOS.map((termo) => ({
  display: termo.display,
  normalized: normalizarTermo(termo.display),
}));

export function getRandomWord(exclude?: string): HangmanWord {
  const pool = exclude ? WORDS.filter((w) => w.normalized !== exclude) : WORDS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getSeededWord(seed: number): HangmanWord {
  return WORDS[(seed >>> 0) % WORDS.length];
}
