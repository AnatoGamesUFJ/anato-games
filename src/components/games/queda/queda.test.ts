import { describe, expect, it } from "vitest";
import { duracaoDaRodada, gerarRodadas, TOTAL_RODADAS } from "./rodadas";
import {
  aplicarQueda,
  aplicarResposta,
  createInitialState,
  getFallBonus,
} from "./useQuedaLogic";
import type { QuedaState } from "./types";

// Partida já começada, sem transição pendente
function emJogo(seed = 42): QuedaState {
  return { ...createInitialState(seed), status: "playing" };
}

// Simula o fim do feedback entre rodadas (o hook faz isso com um timer)
const semTransicao = (s: QuedaState): QuedaState => ({ ...s, transicao: null });

describe("gerarRodadas", () => {
  it("é determinística: mesma semente, mesmas imagens, ordem e posições", () => {
    expect(gerarRodadas(123)).toEqual(gerarRodadas(123));
    expect(gerarRodadas(123)).not.toEqual(gerarRodadas(124));
  });

  it("gera 10 rodadas sem repetir estrutura", () => {
    const rodadas = gerarRodadas(7);
    expect(rodadas).toHaveLength(TOTAL_RODADAS);
    expect(new Set(rodadas.map((r) => r.id)).size).toBe(TOTAL_RODADAS);
    for (const r of rodadas) {
      expect(r.x).toBeGreaterThanOrEqual(0);
      expect(r.x).toBeLessThan(1);
    }
  });

  it("cada queda é mais rápida, até o mínimo de 7 s", () => {
    expect(duracaoDaRodada(0)).toBe(15_000);
    expect(duracaoDaRodada(1)).toBe(14_100);
    expect(duracaoDaRodada(50)).toBe(7_000);
  });
});

describe("getFallBonus", () => {
  it("dá mais bônus quanto mais alto for o acerto", () => {
    expect(getFallBonus(0.1)).toBe(5);
    expect(getFallBonus(0.3)).toBe(3);
    expect(getFallBonus(0.6)).toBe(1);
    expect(getFallBonus(0.9)).toBe(0);
  });
});

describe("aplicarResposta", () => {
  it("aceita a resposta sem acento e em minúsculas", () => {
    const s = emJogo();
    const resposta = s.rodadas[0].normalized.toLowerCase();
    const depois = aplicarResposta(s, resposta, 0.1);
    expect(depois.resultados).toEqual(["acerto"]);
    expect(depois.score).toBe(15);
    expect(depois.atual).toBe(1);
    expect(depois.transicao?.tipo).toBe("acerto");
  });

  it("resposta errada tira 2 pontos e não avança a rodada", () => {
    const depois = aplicarResposta(emJogo(), "xyz", 0.1);
    expect(depois.score).toBe(-2);
    expect(depois.erros).toBe(1);
    expect(depois.atual).toBe(0);
  });

  it("ignora respostas durante a transição e antes de começar", () => {
    const s = emJogo();
    const emTransicao = aplicarResposta(s, s.rodadas[0].display, 0.1);
    expect(aplicarResposta(emTransicao, "xyz", 0.1)).toBe(emTransicao);
    const pronto = createInitialState(1);
    expect(aplicarResposta(pronto, pronto.rodadas[0].display, 0)).toBe(pronto);
  });

  it("vence ao acertar as 10 imagens", () => {
    let s = emJogo();
    for (let i = 0; i < TOTAL_RODADAS; i++) {
      s = semTransicao(aplicarResposta(s, s.rodadas[s.atual].display, 0.9));
    }
    expect(s.status).toBe("won");
    expect(s.finishedAt).not.toBeNull();
    expect(s.score).toBe(TOTAL_RODADAS * 10);
  });
});

describe("aplicarQueda", () => {
  it("cada imagem no chão custa uma vida e a terceira encerra a partida", () => {
    let s = emJogo();
    s = semTransicao(aplicarQueda(s));
    s = semTransicao(aplicarQueda(s));
    expect(s.vidas).toBe(1);
    expect(s.status).toBe("playing");
    s = aplicarQueda(s);
    expect(s.vidas).toBe(0);
    expect(s.status).toBe("lost");
    expect(s.resultados).toEqual(["queda", "queda", "queda"]);
  });

  it("vence com vida sobrando mesmo tendo deixado imagens caírem", () => {
    let s = emJogo();
    s = semTransicao(aplicarQueda(s));
    while (s.status === "playing") {
      s = semTransicao(aplicarResposta(s, s.rodadas[s.atual].display, 0.5));
    }
    expect(s.status).toBe("won");
    expect(s.vidas).toBe(2);
  });
});
