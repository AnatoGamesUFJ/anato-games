import { afterEach, describe, expect, it, vi } from "vitest";

// MODO_DEV é calculado ao carregar o módulo, então cada caso recarrega
async function modoDev(flag: string | undefined, nodeEnv: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_MODO_DEV", flag);
  vi.stubEnv("NODE_ENV", nodeEnv);
  return (await import("./modo-dev")).MODO_DEV;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("MODO_DEV", () => {
  it("liga com a flag em desenvolvimento", async () => {
    expect(await modoDev("true", "development")).toBe(true);
  });

  it("fica desligado sem a flag", async () => {
    expect(await modoDev(undefined, "development")).toBe(false);
    expect(await modoDev("false", "development")).toBe(false);
  });

  it("nunca liga no build de produção, mesmo com a flag", async () => {
    expect(await modoDev("true", "production")).toBe(false);
  });
});
