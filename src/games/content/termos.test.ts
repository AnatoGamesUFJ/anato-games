// Validação do catálogo de termos (termos.json). Pega os erros mais comuns ao
// acrescentar um termo novo: id repetido ou fora do padrão, imagem fora do
// Blob, nome que não cabe no caça-palavras. Rode com `npm test`.
// Passo a passo para acrescentar termos: docs/ADICIONAR_TERMOS_E_IMAGENS.md

import { describe, expect, it } from "vitest";
import dados from "./termos.json";
import { normalizarTermo, TERMOS } from "./termos";
import { BOARD_SIZE } from "@/components/games/caca-palavras/generateBoard";

type Bruto = { id: string; display: string; dica?: string; imagem?: string };
const termos = dados as Bruto[];

// Termos que já existiam com mais letras do que cabem na grade do
// caça-palavras: continuam valendo nos outros jogos, mas nunca aparecem lá.
// Não acrescente novos nomes aqui; prefira um termo de até BOARD_SIZE letras.
const LONGOS_CONHECIDOS = new Set(["flexor-superficial-dos-dedos"]);

const repetidos = (lista: string[]) =>
  lista.filter((v, i) => lista.indexOf(v) !== i);

describe("catálogo de termos (termos.json)", () => {
  it("tem termos suficientes para a Memória (12 pares no nível 5)", () => {
    expect(TERMOS.length).toBeGreaterThanOrEqual(12);
  });

  it("ids são únicos", () => {
    expect(repetidos(termos.map((t) => t.id))).toEqual([]);
  });

  it("ids usam só letras minúsculas sem acento, números e hífens", () => {
    const invalidos = termos
      .map((t) => t.id)
      .filter((id) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id));
    expect(invalidos).toEqual([]);
  });

  it("nomes (display) não se repetem, nem ignorando acentos e espaços", () => {
    expect(repetidos(termos.map((t) => normalizarTermo(t.display)))).toEqual([]);
  });

  it("nomes só têm letras (o caça-palavras e a forca usam só A–Z)", () => {
    const invalidos = termos
      .filter((t) => !/^[A-Z]+$/.test(normalizarTermo(t.display)))
      .map((t) => t.display);
    expect(invalidos).toEqual([]);
  });

  it(`nomes cabem na grade do caça-palavras (até ${BOARD_SIZE} letras)`, () => {
    const longos = termos
      .filter((t) => !LONGOS_CONHECIDOS.has(t.id))
      .filter((t) => normalizarTermo(t.display).length > BOARD_SIZE)
      .map((t) => `${t.display} (${normalizarTermo(t.display).length} letras)`);
    expect(longos).toEqual([]);
  });

  it("toda imagem é uma URL https do Vercel Blob", () => {
    const invalidas = termos
      .filter(
        (t) =>
          !t.imagem ||
          !/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/.+\.(png|jpe?g|webp)$/i.test(
            t.imagem,
          ),
      )
      .map((t) => `${t.id}: ${t.imagem ?? "(sem imagem)"}`);
    expect(invalidas).toEqual([]);
  });

  it("todas as imagens estão no mesmo Blob store", () => {
    const hosts = new Set(termos.map((t) => t.imagem && new URL(t.imagem).host));
    expect(hosts.size).toBe(1);
  });
});
