import { describe, expect, it } from "vitest";
import { validarEvento } from "./evento";

const ID = "3f1c2b9a-1d2e-4f5a-8b6c-7d8e9f0a1b2c";
const SESSAO = "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d";
const existe = (id: string) => id === "olecrano" || id === "tuberculo-conoide";

describe("validarEvento", () => {
  it("aceita um início válido", () => {
    expect(
      validarEvento(
        { acao: "inicio", id: ID, sessaoId: SESSAO, jogo: "forca", modo: "treino", dispositivo: "celular" },
        existe,
      ),
    ).toEqual({ acao: "inicio", id: ID, sessaoId: SESSAO, jogo: "forca", modo: "treino", dispositivo: "celular" });
  });

  it("recusa jogo, modo ou ids inválidos", () => {
    const base = { acao: "inicio", id: ID, sessaoId: SESSAO, jogo: "forca", modo: "treino" };
    expect(validarEvento({ ...base, jogo: "xadrez" }, existe)).toBeNull();
    expect(validarEvento({ ...base, modo: "livre" }, existe)).toBeNull();
    expect(validarEvento({ ...base, id: "1; DROP TABLE" }, existe)).toBeNull();
    expect(validarEvento({ ...base, dispositivo: "geladeira" }, existe)).toBeNull();
  });

  it("aceita fim com termos e descarta termos repetidos", () => {
    const ev = validarEvento(
      {
        acao: "fim",
        id: ID,
        sessaoId: SESSAO,
        tempoJogoMs: 12000,
        pontuacao: 30,
        venceu: true,
        detalhes: { nivel: 5 },
        termos: [
          { id: "olecrano", acertou: true, erros: 1, tempoMs: 3000 },
          { id: "olecrano", acertou: false, erros: 0, tempoMs: null },
        ],
      },
      existe,
    );
    expect(ev).toMatchObject({ acao: "fim", termos: [{ id: "olecrano", acertou: true, erros: 1 }] });
  });

  it("recusa termos fora do catálogo e detalhes estranhos", () => {
    const base = { acao: "fim", id: ID, sessaoId: SESSAO };
    expect(validarEvento({ ...base, termos: [{ id: "inventado", acertou: true, erros: 0 }] }, existe)).toBeNull();
    expect(validarEvento({ ...base, detalhes: { nivel: { a: 1 } } }, existe)).toBeNull();
    expect(validarEvento({ ...base, tempoJogoMs: -1 }, existe)).toBeNull();
  });

  it("aceita abandono só com o mínimo", () => {
    expect(validarEvento({ acao: "abandono", id: ID, sessaoId: SESSAO }, existe)).toMatchObject({
      acao: "abandono",
      termos: [],
      pontuacao: null,
    });
  });
});
