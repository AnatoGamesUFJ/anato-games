import { describe, expect, it } from "vitest";
import {
  calcularProgresso,
  ofensivaEfetiva,
  type ProgressoAnterior,
} from "./ofensiva";

const vitoria = { pontuacao: 50, tempoMilissegundos: 60_000, venceu: true, estadoDiario: {} };

const anterior = (over: Partial<ProgressoAnterior> = {}): ProgressoAnterior => ({
  ultimaData: "2026-03-09",
  maiorPontuacao: 80,
  melhorTempoMilissegundos: 90_000,
  ofensivaAtual: 4,
  maiorOfensiva: 6,
  ...over,
});

describe("calcularProgresso", () => {
  it("primeira partida começa a ofensiva em 1", () => {
    const p = calcularProgresso(null, "2026-03-10", vitoria)!;
    expect(p.ofensivaAtual).toBe(1);
    expect(p.maiorPontuacao).toBe(50);
    expect(p.novoRecorde).toBe(false);
  });

  it("jogar no dia seguinte soma 1 à ofensiva", () => {
    expect(calcularProgresso(anterior(), "2026-03-10", vitoria)!.ofensivaAtual).toBe(5);
  });

  it("pular um dia recomeça a ofensiva, mantendo a maior", () => {
    const p = calcularProgresso(anterior(), "2026-03-12", vitoria)!;
    expect(p.ofensivaAtual).toBe(1);
    expect(p.maiorOfensiva).toBe(6);
  });

  it("não deixa jogar o desafio duas vezes no mesmo dia", () => {
    expect(calcularProgresso(anterior({ ultimaData: "2026-03-10" }), "2026-03-10", vitoria)).toBeNull();
  });

  it("recordes só melhoram e o tempo só vale em vitória", () => {
    const derrota = { ...vitoria, pontuacao: 120, tempoMilissegundos: 1_000, venceu: false };
    const p = calcularProgresso(anterior(), "2026-03-10", derrota)!;
    expect(p.maiorPontuacao).toBe(120);
    expect(p.novoRecorde).toBe(true);
    expect(p.melhorTempoMilissegundos).toBe(90_000);
  });
});

describe("ofensivaEfetiva", () => {
  it("zera a ofensiva exibida se o último desafio foi antes de ontem", () => {
    expect(ofensivaEfetiva("2026-03-09", 4, "2026-03-10")).toBe(4);
    expect(ofensivaEfetiva("2026-03-08", 4, "2026-03-10")).toBe(0);
    expect(ofensivaEfetiva(null, 4, "2026-03-10")).toBe(0);
  });
});
