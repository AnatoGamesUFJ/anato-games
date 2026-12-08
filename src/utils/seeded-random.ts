// utils/seeded-random.ts
//
// Gerador de números pseudoaleatórios COM SEMENTE (mulberry32).
//
// Dada a mesma semente, a sequência produzida é sempre idêntica — em qualquer
// navegador, no servidor e entre execuções. Isso é o que permite que um jogo
// seja igual para todo mundo (modo diário: a semente vem do dia) e, ao mesmo
// tempo, infinitamente variável (treino: semente sorteada).
//
// Por que é determinístico entre ambientes: usa apenas aritmética inteira de
// 32 bits (Math.imul, >>>, ^) e uma divisão por 2^32 (potência de 2, exata em
// ponto flutuante). Não usa Math.random nem nada dependente de locale.

export interface Rng {
  /** Número em [0, 1) */
  next(): number;
  /** Inteiro em [0, max) */
  int(max: number): number;
  /** Cópia embaralhada (Fisher-Yates) — não altera o array original */
  shuffle<T>(items: readonly T[]): T[];
}

const UINT32 = 4294967296; // 2^32

export function createRng(seed: number): Rng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32;
  };

  const int = (max: number): number => Math.floor(next() * max);

  const shuffle = <T>(items: readonly T[]): T[] => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  return { next, int, shuffle };
}

/**
 * Deriva uma nova semente a partir de outra (ex.: tentativa nº N de gerar um
 * tabuleiro). Determinística: mesma (seed, salt) => mesmo resultado.
 */
export function deriveSeed(seed: number, salt: number): number {
  return (Math.imul(seed >>> 0, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0;
}

/**
 * Converte um texto em semente de 32 bits (FNV-1a). Determinística e
 * independente de locale. Ex.: hashSeed("caca-palavras:412").
 */
export function hashSeed(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Semente aleatória de 32 bits — usada nos modos de treino. */
export function randomSeed(): number {
  return Math.floor(Math.random() * UINT32);
}
