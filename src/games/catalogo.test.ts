import { describe, expect, it } from "vitest";
import { GAMES_META, isGameSlug } from "./meta";
import { normalizarTermo, TERMOS } from "./content/termos";

describe("catálogo de jogos", () => {
  it("slugs são únicos e reconhecidos", () => {
    const slugs = GAMES_META.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs).toContain("queda");
    expect(isGameSlug("queda")).toBe(true);
    expect(isGameSlug("geral")).toBe(false);
  });
});

describe("catálogo de termos", () => {
  it("todo termo tem imagem e id único", () => {
    expect(TERMOS.length).toBeGreaterThanOrEqual(10);
    expect(new Set(TERMOS.map((t) => t.id)).size).toBe(TERMOS.length);
    for (const t of TERMOS) expect(t.imagem).toMatch(/^https?:\/\/|^\//);
  });

  it("normaliza removendo acento, espaço e caixa", () => {
    expect(normalizarTermo("Tubérculo Conóide")).toBe("TUBERCULOCONOIDE");
    expect(normalizarTermo("fossa do olécrano")).toBe("FOSSADOOLECRANO");
  });
});
