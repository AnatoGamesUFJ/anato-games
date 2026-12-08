// Trava da coleta (aprovação do CEP): sem NEXT_PUBLIC_COLETA_AUTORIZADA=true
// nada é coletado, nem em produção; e a API de métricas não grava nada.

import { afterEach, describe, expect, it, vi } from "vitest";

async function config(env: Record<string, string | undefined>) {
  vi.resetModules();
  for (const [k, v] of Object.entries(env)) vi.stubEnv(k, v);
  return import("./config");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@/lib/db");
  vi.doUnmock("@/lib/auth");
  vi.doUnmock("next-auth");
});

describe("COLETA_AUTORIZADA", () => {
  it("começa desligada quando a variável não existe", async () => {
    const c = await config({ NEXT_PUBLIC_COLETA_AUTORIZADA: undefined, NODE_ENV: "production" });
    expect(c.COLETA_AUTORIZADA).toBe(false);
    expect(c.METRICAS_NO_NAVEGADOR).toBe(false);
  });

  it.each(["false", "1", "TRUE", "sim", ""])(
    "qualquer valor diferente de \"true\" (%j) mantém desligada",
    async (valor) => {
      const c = await config({ NEXT_PUBLIC_COLETA_AUTORIZADA: valor, NODE_ENV: "production" });
      expect(c.COLETA_AUTORIZADA).toBe(false);
      expect(c.METRICAS_NO_NAVEGADOR).toBe(false);
    },
  );

  it("desligada vence o NEXT_PUBLIC_METRICAS_EM_DEV", async () => {
    const c = await config({
      NEXT_PUBLIC_COLETA_AUTORIZADA: "false",
      NEXT_PUBLIC_METRICAS_EM_DEV: "true",
      NODE_ENV: "development",
    });
    expect(c.METRICAS_NO_NAVEGADOR).toBe(false);
  });

  it("ligada: coleta em produção", async () => {
    const c = await config({ NEXT_PUBLIC_COLETA_AUTORIZADA: "true", NODE_ENV: "production" });
    expect(c.METRICAS_NO_NAVEGADOR).toBe(true);
  });

  it("ligada: em dev continua dependendo do NEXT_PUBLIC_METRICAS_EM_DEV", async () => {
    const semDev = await config({
      NEXT_PUBLIC_COLETA_AUTORIZADA: "true",
      NEXT_PUBLIC_METRICAS_EM_DEV: "false",
      NODE_ENV: "development",
    });
    expect(semDev.METRICAS_NO_NAVEGADOR).toBe(false);

    const comDev = await config({
      NEXT_PUBLIC_COLETA_AUTORIZADA: "true",
      NEXT_PUBLIC_METRICAS_EM_DEV: "true",
      NODE_ENV: "development",
    });
    expect(comDev.METRICAS_NO_NAVEGADOR).toBe(true);
  });
});

describe("POST /api/metricas", () => {
  const corpo = JSON.stringify({
    acao: "inicio",
    id: "00000000-0000-4000-8000-000000000000",
    sessaoId: "00000000-0000-4000-8000-000000000001",
    jogo: "forca",
    modo: "treino",
    dispositivo: "celular",
  });

  async function enviar(coleta: string) {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_COLETA_AUTORIZADA", coleta);
    vi.stubEnv("DATABASE_URL", "mysql://teste");
    const execute = vi.fn(async () => [{ affectedRows: 1 }]);
    const getDb = vi.fn(() => ({ execute }));
    vi.doMock("@/lib/db", () => ({ getDb }));
    vi.doMock("@/lib/auth", () => ({ authOptions: {} }));
    vi.doMock("next-auth", () => ({ getServerSession: vi.fn(async () => null) }));
    const { POST } = await import("@/app/api/metricas/route");
    const res = await POST(
      new Request("http://x/api/metricas", { method: "POST", body: corpo }),
    );
    return { res, execute };
  }

  it("coleta desligada: responde 204 sem tocar no banco", async () => {
    const { res, execute } = await enviar("false");
    expect(res.status).toBe(204);
    expect(execute).not.toHaveBeenCalled();
  });

  it("coleta ligada: o mesmo evento é gravado (controle do teste acima)", async () => {
    const { execute } = await enviar("true");
    expect(execute).toHaveBeenCalled();
  });
});
