import { describe, expect, it } from "vitest";
import { sugerirVinculo, validarCadastro } from "./vinculo";

describe("sugerirVinculo", () => {
  it("sugere estudante para o domínio de discentes", () => {
    expect(sugerirVinculo("aluno@discente.ufj.edu.br")).toBe("discente");
    expect(sugerirVinculo("  Aluno@Discente.UFJ.edu.br ")).toBe("discente");
  });

  it("sugere professor para o domínio institucional", () => {
    expect(sugerirVinculo("prof@ufj.edu.br")).toBe("docente");
  });

  it("sugere público geral para qualquer outro e-mail", () => {
    expect(sugerirVinculo("alguem@gmail.com")).toBe("publico_geral");
    expect(sugerirVinculo("x@naoufj.edu.br")).toBe("publico_geral");
    expect(sugerirVinculo(null)).toBe("publico_geral");
  });
});

describe("validarCadastro", () => {
  it("aceita estudante com curso e período", () => {
    expect(validarCadastro({ vinculo: "discente", curso: "Medicina", periodo: 3 })).toEqual({
      vinculo: "discente",
      curso: "Medicina",
      periodo: 3,
    });
  });

  it("curso e período são opcionais para estudante", () => {
    expect(validarCadastro({ vinculo: "discente", curso: "", periodo: null })).toEqual({
      vinculo: "discente",
      curso: null,
      periodo: null,
    });
  });

  it("descarta curso e período de quem não é estudante", () => {
    expect(validarCadastro({ vinculo: "docente", curso: "Medicina", periodo: 3 })).toEqual({
      vinculo: "docente",
      curso: null,
      periodo: null,
    });
  });

  it("recusa valores fora da lista", () => {
    expect(validarCadastro({ vinculo: "admin" })).toBeNull();
    expect(validarCadastro({ vinculo: "discente", curso: "Inventado" })).toBeNull();
    expect(validarCadastro({ vinculo: "discente", periodo: 0 })).toBeNull();
    expect(validarCadastro({ vinculo: "discente", periodo: 13 })).toBeNull();
    expect(validarCadastro({ vinculo: "discente", periodo: 2.5 })).toBeNull();
    expect(validarCadastro(null)).toBeNull();
  });
});
