import { describe, expect, it } from "vitest";
import {
  DIA_ZERO,
  diaAnterior,
  diaEmSaoPaulo,
  numeroDoDia,
  proximaViradaEmMs,
  seedDoDia,
} from "./dia";

describe("datas do desafio", () => {
  it("DIA_ZERO continua 2026-01-01 (mudar troca o desafio de todos os dias)", () => {
    expect(DIA_ZERO).toBe("2026-01-01");
    expect(numeroDoDia(DIA_ZERO)).toBe(0);
    expect(numeroDoDia("2026-01-31")).toBe(30);
  });

  it("o dia vira à meia-noite de Brasília (03:00 UTC)", () => {
    expect(diaEmSaoPaulo(new Date("2026-03-10T02:59:59Z"))).toBe("2026-03-09");
    expect(diaEmSaoPaulo(new Date("2026-03-10T03:00:00Z"))).toBe("2026-03-10");
  });

  it("calcula o dia anterior na virada de mês e de ano", () => {
    expect(diaAnterior("2026-03-01")).toBe("2026-02-28");
    expect(diaAnterior("2027-01-01")).toBe("2026-12-31");
  });

  it("o próximo desafio começa às 00:00 do dia seguinte em Brasília", () => {
    expect(new Date(proximaViradaEmMs("2026-03-09")).toISOString()).toBe(
      "2026-03-10T03:00:00.000Z",
    );
  });

  it("a semente é a mesma para o mesmo jogo e dia, e muda entre jogos", () => {
    expect(seedDoDia("queda", 300)).toBe(seedDoDia("queda", 300));
    expect(seedDoDia("queda", 300)).not.toBe(seedDoDia("forca", 300));
    expect(seedDoDia("queda", 300)).not.toBe(seedDoDia("queda", 301));
  });
});
