import { describe, expect, it } from "vitest";
import { lerFiltroUso } from "./consultas";

// Os valores do filtro entram direto no texto do HogQL: só podem sair de
// listas fechadas.
describe("lerFiltroUso", () => {
  it("usa padrões seguros", () => {
    expect(lerFiltroUso({})).toEqual({ ambiente: "production", dias: 30, vinculo: null });
  });

  it("aceita valores das listas", () => {
    expect(lerFiltroUso({ ambiente: "local", dias: "7", vinculo: "discente" })).toEqual({
      ambiente: "local",
      dias: 7,
      vinculo: "discente",
    });
    expect(lerFiltroUso({ vinculo: "sem" }).vinculo).toBe("sem");
  });

  it("descarta tentativas de injeção e valores fora da lista", () => {
    const f = lerFiltroUso({
      ambiente: "production' OR 1=1 --",
      dias: "30; DROP",
      vinculo: "discente' OR '1'='1",
    });
    expect(f).toEqual({ ambiente: "production", dias: 30, vinculo: null });
    expect(lerFiltroUso({ dias: "365" }).dias).toBe(30);
  });
});
