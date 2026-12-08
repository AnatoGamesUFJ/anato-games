// src/games/meta.ts
//
// Metadados dos jogos (slug, título, descrição, capa). Módulo "puro": pode ser
// importado tanto por Server Components quanto por Client Components.
// Os componentes dos jogos (que exigem o navegador) ficam em registry.ts.
//
// Para adicionar um jogo novo:
//   1. Crie a pasta src/components/games/<slug>/ com o componente do jogo
//      (ele recebe GameProps — ver games/modes.ts).
//   2. Adicione uma entrada aqui.
//   3. Registre o componente em registry.ts (o TypeScript avisa se faltar).

export interface GameMeta {
  slug: string;
  title: string;
  description: string;
  /** Caminho da imagem de capa em /public (ex: "/img/Img1.png") */
  thumbnail: string;
}

export const GAMES_META = [
  {
    slug: "memoria",
    title: "AnatoMatch",
    description: "Jogo da memória: combine os pares de peças anatômicas.",
    thumbnail: "/img/Img1.png",
  },
  {
    slug: "caca-palavras",
    title: "Caça-palavras Anatômico",
    description: "Encontre os nomes das peças anatômicas escondidos na grade.",
    thumbnail: "/img/Img2.png",
  },
  {
    slug: "forca",
    title: "Forca Anatômica",
    description:
      "Descubra o nome da estrutura anatômica antes que o boneco seja completado.",
    thumbnail: "/img/Img3.png",
  },
  {
    slug: "queda",
    title: "Queda Anatômica",
    description:
      "Digite o nome da estrutura antes que a imagem caia no chão.",
    thumbnail: "/img/Img4.jpg",
  },
] as const satisfies readonly GameMeta[];

export type GameSlug = (typeof GAMES_META)[number]["slug"];

export function getGameMeta(slug: string): GameMeta | undefined {
  return (GAMES_META as readonly GameMeta[]).find((g) => g.slug === slug);
}

export function isGameSlug(slug: string): slug is GameSlug {
  return getGameMeta(slug) !== undefined;
}
