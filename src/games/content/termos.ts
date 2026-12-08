// src/games/content/termos.ts
//
// Catálogo ÚNICO de termos anatômicos, compartilhado por todos os jogos
// (memória, forca, caça-palavras). Os dados ficam em termos.json — arquivo
// puro de dados; este módulo adiciona tipagem e a regra da imagem obrigatória.
// O caça-palavras gera as cartelas a partir destes termos
// (components/games/caca-palavras/generateBoard.ts).
//
// Para adicionar um termo: acrescente uma entrada em termos.json (passo a
// passo, inclusive o upload da imagem no Vercel Blob, em
// docs/ADICIONAR_TERMOS_E_IMAGENS.md; o catálogo é validado por termos.test.ts).
//   - `id` é estável: nunca altere nem remova um id existente, e acrescente
//     novos termos sempre no FIM da lista (o modo diário vai depender da ordem).
//   - `imagem` é OBRIGATÓRIA. Termos sem imagem são ignorados por todos os
//     jogos: mais adiante a imagem será exibida ao jogador depois que ele
//     acertar o termo, para associar a palavra à região do corpo.

import dados from "./termos.json";

export interface Termo {
  /** Identificador estável (slug), ex: "tuberculo-conoide" */
  id: string;
  /** Texto exibido ao jogador (com acentos e espaços), ex: "Tubérculo Conóide" */
  display: string;
  /** Dica opcional (usada na forca) */
  dica?: string;
  /** URL da imagem no Vercel Blob (https://<store>.public.blob.vercel-storage.com/...). Obrigatória. */
  imagem: string;
}

/**
 * Texto normalizado usado nas grades e na comparação de letras:
 * maiúsculo, sem acentos e sem espaços. Ex: "Tubérculo Conóide" -> "TUBERCULOCONOIDE".
 */
export function normalizarTermo(display: string): string {
  return display
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "");
}

type TermoBruto = Omit<Termo, "imagem"> & { imagem?: string };

/**
 * Termos utilizáveis nos jogos — apenas os que possuem imagem.
 * A ordem do JSON é preservada (a memória usa os primeiros N de cada nível).
 */
export const TERMOS: Termo[] = (dados as TermoBruto[]).filter(
  (termo): termo is Termo => {
    if (termo.imagem) return true;
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `[catálogo] Termo "${termo.display}" ignorado: não possui imagem.`,
      );
    }
    return false;
  },
);

const NORMALIZADOS_DISPONIVEIS = new Set(
  TERMOS.map((termo) => normalizarTermo(termo.display)),
);

/** Indica se um termo (já normalizado) está disponível no catálogo. */
export function termoDisponivel(normalizado: string): boolean {
  return NORMALIZADOS_DISPONIVEIS.has(normalizado);
}

const ID_POR_NORMALIZADO = new Map(
  TERMOS.map((termo) => [normalizarTermo(termo.display), termo.id]),
);

/** Id estável do termo a partir do texto normalizado (usado nas métricas). */
export function termoIdPorNormalizado(normalizado: string): string | undefined {
  return ID_POR_NORMALIZADO.get(normalizado);
}
