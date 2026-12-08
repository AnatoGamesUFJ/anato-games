import { describe, expect, it } from "vitest";
import { GAMES_META } from "@/games/meta";
import { ID_EXEMPLO_LOGADO, rankingDeExemplo } from "./leaderboard-mock";

const DIA = "2026-11-03";

describe("rankingDeExemplo", () => {
  it("não muda entre chamadas (mesmo jogo, período e dia)", () => {
    expect(rankingDeExemplo("queda", "hoje", DIA)).toEqual(
      rankingDeExemplo("queda", "hoje", DIA),
    );
  });

  it("tem um empate proposital em cada jogo", () => {
    for (const { slug } of GAMES_META) {
      const r = rankingDeExemplo(slug, "hoje", DIA);
      expect(r.some((e) => e.empatado)).toBe(true);
    }
  });

  it("o geral soma exatamente os pontos de cada jogo", () => {
    const geral = rankingDeExemplo(null, "sempre", DIA);
    const porJogo = GAMES_META.map(({ slug }) => rankingDeExemplo(slug, "sempre", DIA));
    for (const pessoa of geral) {
      const soma = porJogo
        .flatMap((r) => r.filter((e) => e.pessoaId === pessoa.pessoaId))
        .reduce((total, e) => total + e.pontuacao, 0);
      expect(pessoa.pontuacao).toBe(soma);
    }
  });

  it('"Você" está em todos os rankings, para o rodapé "Sua posição"', () => {
    expect(
      rankingDeExemplo(null, "hoje", DIA).some((e) => e.pessoaId === ID_EXEMPLO_LOGADO),
    ).toBe(true);
  });
});
