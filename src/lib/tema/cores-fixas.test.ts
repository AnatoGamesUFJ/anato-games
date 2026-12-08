// Regressão do tema escuro: componentes devem usar as variáveis da paleta
// (bg-plate, text-ink, text-success...) em vez de cores fixas do Tailwind
// (bg-white, text-slate-700...) ou hexadecimais, que não mudam com o tema.

import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const SRC = fileURLToPath(new URL("../../", import.meta.url));

function arquivos(dir: string, extensoes: string[]): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const caminho = join(dir, e.name);
    if (e.isDirectory()) return arquivos(caminho, extensoes);
    return extensoes.some((x) => e.name.endsWith(x)) && !e.name.includes(".test.")
      ? [caminho]
      : [];
  });
}

const rel = (p: string) => relative(SRC, p).replaceAll("\\", "/");

// Ilustrações com cores próprias (ícones dos jogos, logo, logo do Google):
// são desenhos, iguais nos dois temas.
const ILUSTRACOES = [/^assets\/svg\//, /^components\/auth\/LoginModal\.tsx$/];

const CLASSE_FIXA =
  /(?<![\w-])(?:[\w-]+:)*(?:bg|text|border|fill|stroke|ring|shadow|from|to|via|outline|decoration|divide|placeholder|caret|accent)-(?:white|black|(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3})(?:\/\d+)?(?![\w-])/g;

const HEX = /#[0-9a-fA-F]{3,8}\b/g;

describe("cores fixas", () => {
  const tsx = arquivos(SRC, [".tsx", ".ts"]).filter(
    (p) => !ILUSTRACOES.some((re) => re.test(rel(p))),
  );

  it("componentes não usam classes de cor fixa do Tailwind", () => {
    const achados = tsx.flatMap((p) =>
      [...readFileSync(p, "utf8").matchAll(CLASSE_FIXA)].map(
        (m) => `${rel(p)}: ${m[0]}`,
      ),
    );
    expect(achados).toEqual([]);
  });

  it("componentes não usam cores hexadecimais", () => {
    const achados = tsx.flatMap((p) =>
      readFileSync(p, "utf8")
        .split("\n")
        // comentários podem citar issues (#989) e afins
        .filter((linha) => !/^\s*(\/\/|\*|\/\*)/.test(linha))
        .flatMap((linha) =>
          [...linha.matchAll(HEX)].map((m) => `${rel(p)}: ${m[0]}`),
        ),
    );
    expect(achados).toEqual([]);
  });

  it("CSS dos componentes só define cor em variáveis (nunca direto na regra)", () => {
    const css = arquivos(SRC, [".css"]).filter((p) => !p.endsWith("globals.css"));
    const achados = css.flatMap((p) =>
      readFileSync(p, "utf8")
        .split("\n")
        .map((linha, i) => [linha, i + 1] as const)
        .filter(
          ([linha]) =>
            /#[0-9a-fA-F]{3,8}\b|rgba?\(|\b(white|black)\b/.test(linha) &&
            !/^\s*--[\w-]+\s*:/.test(linha),
        )
        .map(([linha, n]) => `${rel(p)}:${n}: ${linha.trim()}`),
    );
    expect(achados).toEqual([]);
  });
});
