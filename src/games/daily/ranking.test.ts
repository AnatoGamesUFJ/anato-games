import { describe, expect, it } from "vitest";
import {
  classificar,
  primeiroNome,
  recortarRanking,
  type EntradaRanking,
} from "./ranking";

const entrada = (
  nome: string,
  pontuacao: number,
  tempoMilissegundos: number | null,
): EntradaRanking => ({ pessoaId: nome, nome, pontuacao, tempoMilissegundos });

describe("classificar", () => {
  it("ordena por pontuação e desempata pelo menor tempo", () => {
    const r = classificar([
      entrada("C", 50, 1000),
      entrada("A", 80, 9000),
      entrada("B", 80, 3000),
    ]);
    expect(r.map((e) => e.nome)).toEqual(["B", "A", "C"]);
    expect(r.map((e) => e.posicao)).toEqual([1, 2, 3]);
  });

  it("divide a posição em empate exato e pula as seguintes (1, 2, 2, 4)", () => {
    const r = classificar([
      entrada("A", 100, 1000),
      entrada("B", 90, 2000),
      entrada("C", 90, 2000),
      entrada("D", 10, 5000),
    ]);
    expect(r.map((e) => e.posicao)).toEqual([1, 2, 2, 4]);
    expect(r.map((e) => e.empatado)).toEqual([false, true, true, false]);
  });

  it("coloca tempo nulo depois de qualquer tempo registrado", () => {
    const r = classificar([entrada("Sem", 70, null), entrada("Com", 70, 99999)]);
    expect(r.map((e) => e.nome)).toEqual(["Com", "Sem"]);
    expect(r[1].posicao).toBe(2);
  });

  it("preserva campos extras, como a contagem de jogos do geral", () => {
    const [e] = classificar([{ ...entrada("A", 10, 1), jogos: 3 }]);
    expect(e.jogos).toBe(3);
  });
});

describe("recortarRanking", () => {
  const todas = classificar(
    Array.from({ length: 8 }, (_, i) => entrada(`P${i}`, 100 - i, 1000)),
  );

  it("corta a lista e informa o total", () => {
    const r = recortarRanking(todas, null, 5);
    expect(r.entradas).toHaveLength(5);
    expect(r.total).toBe(8);
    expect(r.minha).toBeNull();
  });

  it("acha a posição de quem pediu mesmo fora do corte", () => {
    const r = recortarRanking(todas, "P7", 5);
    expect(r.minha?.posicao).toBe(8);
  });

  it("devolve null para quem não está no ranking", () => {
    expect(recortarRanking(todas, "ninguem", 5).minha).toBeNull();
  });
});

describe("primeiroNome", () => {
  it("mantém só o primeiro nome", () => {
    expect(primeiroNome("  Maria  da Silva ")).toBe("Maria");
  });
  it("usa um nome genérico quando vazio", () => {
    expect(primeiroNome("   ")).toBe("Jogador");
  });
});
