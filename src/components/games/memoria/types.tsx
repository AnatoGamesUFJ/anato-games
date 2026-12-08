// components/games/memoria/types.ts
// Renomeado de src/types/game.d.tsx — conteúdo idêntico, apenas movido para
// dentro da pasta do jogo, já que esses tipos são específicos da memória.

import { TERMOS } from "@/games/content/termos";
import { LucideIcon } from "lucide-react";
import Image from "next/image";
import { ReactElement } from "react";

// --- ENUMS E CONSTANTES ---

/**
 * Enum para o status do jogo.
 */
export enum GameStatus {
  Start = "start",
  InitialFlip = "initialFlip",
  Playing = "playing",
  Win = "win",
  FinalWin = "finalWin",
}

/**
 * Tipos de Conteúdo de Cartão para o pareamento: Imagem (simulada por Icone) ou Nome.
 */
export type CardContentType = "image" | "name";

// --- INTERFACES DE DADOS ---

/**
 * Estrutura base para um par de anatomia.
 */
export interface AnatomyPair {
  key: string;
  name: string;
  imageUrl: string;
}

/**
 * Estrutura de uma carta individual no tabuleiro.
 */
export interface CardData {
  id: number;
  pieceKey: string;
  content: React.ReactNode;
  type: CardContentType;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface MemoriaEstadoDiario {
  versao: 1;
  jogo: "memoria";
  nivelFinal: number;
  matchedCardIds: number[];
  score: number;
  elapsedMilliseconds: number;
}

/**
 * Estrutura das configurações de nível.
 */
export interface LevelConfig {
  level: number;
  pairs: number;
  cardsPerLevel: number;
}

// --- CONFIGURAÇÃO DE DADOS ---
// Derivado do catálogo único (src/games/content/termos.ts). A ordem do catálogo
// é mantida: cada nível usa os primeiros N termos.
// Sem `alt` de propósito: o texto da imagem revelaria o nome da carta.
export const ANATOMY_PAIRS: AnatomyPair[] = TERMOS.map((termo) => ({
  key: termo.id,
  name: termo.display,
  imageUrl: termo.imagem,
}));

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, pairs: 2, cardsPerLevel: 4 },
  { level: 2, pairs: 4, cardsPerLevel: 8 },
  { level: 3, pairs: 6, cardsPerLevel: 12 },
  { level: 4, pairs: 8, cardsPerLevel: 16 },
  { level: 5, pairs: 12, cardsPerLevel: 24 },
];
