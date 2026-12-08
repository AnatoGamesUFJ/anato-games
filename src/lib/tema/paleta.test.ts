// Paleta clara/escura (globals.css): todo token do tema claro existe no
// escuro e os pares de texto/fundo usados nas telas têm contraste suficiente
// (WCAG: 4,5 para texto comum, 3 para ícones e texto grande).

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const css = readFileSync(
  fileURLToPath(new URL("../../app/globals.css", import.meta.url)),
  "utf8",
);

/** Variáveis --atlas-*, --game-* e --medal-* do primeiro bloco `seletor {`. */
function tokens(seletor: string): Map<string, string> {
  const inicio = css.indexOf(`${seletor} {\n    /* Tema`);
  expect(inicio, `bloco ${seletor} da paleta`).toBeGreaterThanOrEqual(0);
  const bloco = css.slice(inicio, css.indexOf("\n}", inicio));
  const mapa = new Map<string, string>();
  for (const [, nome, valor] of bloco.matchAll(
    /--((?:atlas|game|medal)-[\w-]+):\s*([^;]+);/g,
  )) {
    mapa.set(nome, valor.trim());
  }
  return mapa;
}

const claro = tokens(":root");
const escuro = tokens(".dark");

type Rgba = [number, number, number, number];

function cor(valor: string): Rgba {
  const hex = valor.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgba = valor.match(/^rgba?\(([^)]+)\)$/);
  if (rgba) {
    const [r, g, b, a = "1"] = rgba[1].split(",").map((x) => x.trim());
    return [Number(r), Number(g), Number(b), Number(a)];
  }
  throw new Error(`cor não reconhecida: ${valor}`);
}

/** Cor do token no tema; tokens de identidade só existem no :root. */
function valor(tema: Map<string, string>, nome: string): Rgba {
  const v = tema.get(nome) ?? claro.get(nome);
  if (!v) throw new Error(`token ausente: --${nome}`);
  return cor(v);
}

function sobre([r, g, b, a]: Rgba, [fr, fg, fb]: Rgba): Rgba {
  return [r * a + fr * (1 - a), g * a + fg * (1 - a), b * a + fb * (1 - a), 1];
}

function luminancia([r, g, b]: Rgba): number {
  const canal = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

function contraste(a: Rgba, b: Rgba): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// [texto, fundo, mínimo]
const PARES: [string, string, number][] = [
  ["atlas-ink", "atlas-paper", 4.5],
  ["atlas-ink", "atlas-plate", 4.5],
  ["atlas-ink-soft", "atlas-paper", 4.5],
  ["atlas-ink-soft", "atlas-plate", 4.5],
  ["atlas-brand", "atlas-plate", 4.5], // links
  ["atlas-brand", "atlas-paper", 4.5],
  ["atlas-on-brand", "atlas-brand", 4.5],
  ["atlas-paper", "atlas-ink", 4.5], // botões invertidos (bg-ink text-paper)
  ["atlas-success", "atlas-plate", 4.5],
  ["atlas-success", "atlas-success-soft", 4.5],
  ["atlas-danger", "atlas-plate", 4.5],
  ["atlas-danger", "atlas-danger-soft", 4.5],
  ["atlas-gold", "atlas-plate", 2.5], // só ícone de troféu, decorativo
  ["atlas-on-highlight", "atlas-highlight", 4.5],
  ["atlas-on-action", "atlas-action", 4.5],
  ["atlas-on-memo", "atlas-memo-back", 4.5],
  ["atlas-on-memo", "atlas-memo-back-hover", 4.5],
  ["atlas-on-accent", "game-queda", 4.5],
  ["atlas-on-accent", "medal-gold", 4.5],
  ["atlas-on-accent", "medal-silver", 4.5],
  ["atlas-on-accent", "medal-bronze", 4.5],
];

describe("paleta de cores", () => {
  it("todo token do tema claro tem versão no tema escuro", () => {
    const faltando = [...claro.keys()].filter(
      (k) => k.startsWith("atlas-") && !escuro.has(k),
    );
    expect(faltando).toEqual([]);
  });

  it("moldura de imagem é branca nos dois temas (imagens têm fundo branco)", () => {
    expect(claro.get("atlas-photo")).toBe("#ffffff");
    expect(escuro.get("atlas-photo")).toBe("#ffffff");
  });

  it("tema escuro é de fato escuro (papel e prancha escuros, tinta clara)", () => {
    expect(luminancia(valor(escuro, "atlas-paper"))).toBeLessThan(0.05);
    expect(luminancia(valor(escuro, "atlas-plate"))).toBeLessThan(0.05);
    expect(luminancia(valor(escuro, "atlas-ink"))).toBeGreaterThan(0.6);
  });

  for (const [nomeTema, tema] of [
    ["claro", claro],
    ["escuro", escuro],
  ] as const) {
    it.each(PARES)(
      `tema ${nomeTema}: --%s sobre --%s tem contraste ≥ %s`,
      (texto, fundo, minimo) => {
        const base = valor(tema, fundo);
        const c = contraste(sobre(valor(tema, texto), base), base);
        expect(c).toBeGreaterThanOrEqual(minimo);
      },
    );
  }
});
