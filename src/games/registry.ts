// src/games/registry.ts
//
// Catálogo de jogos para o CLIENTE: junta os metadados (games/meta.ts) com o
// componente de cada jogo, carregado via next/dynamic com ssr:false (por isso
// este módulo NÃO pode ser importado por Server Components — eles usam meta.ts).
//
// A estante (StartScreen) e a rota de jogo leem este array — nenhum dos dois
// precisa ser alterado quando um jogo novo é adicionado.

import dynamic from "next/dynamic";
import { ComponentType } from "react";
import { GAMES_META, type GameMeta, type GameSlug } from "./meta";
import type { GameProps } from "./modes";

export interface GameDefinition extends GameMeta {
  /** Componente do jogo, carregado via next/dynamic com ssr:false */
  component: ComponentType<GameProps>;
}

// Record<GameSlug, ...> faz o TypeScript acusar se um jogo de meta.ts ficar
// sem componente registrado aqui.
const COMPONENTS: Record<GameSlug, ComponentType<GameProps>> = {
  memoria: dynamic<GameProps>(
    () => import("@/components/games/memoria/MemoriaGame"),
    { ssr: false },
  ),
  "caca-palavras": dynamic<GameProps>(
    () => import("@/components/games/caca-palavras/CacaPalavrasGame"),
    { ssr: false },
  ),
  forca: dynamic<GameProps>(
    () => import("@/components/games/forca/ForcaGame"),
    { ssr: false },
  ),
  queda: dynamic<GameProps>(
    () => import("@/components/games/queda/QuedaGame"),
    { ssr: false },
  ),
};

export const GAMES: GameDefinition[] = GAMES_META.map((meta) => ({
  ...meta,
  component: COMPONENTS[meta.slug],
}));

export function getGameBySlug(slug: string): GameDefinition | undefined {
  return GAMES.find((g) => g.slug === slug);
}
