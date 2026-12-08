// src/lib/posthog/api.ts
//
// Cliente mínimo da API de consultas do PostHog (HogQL). Código de SERVIDOR:
// usa a chave PESSOAL (POSTHOG_API_KEY_PESSOAL, sem NEXT_PUBLIC_), que nunca
// pode ir para o navegador. A chave só precisa da permissão `query:read`.
//
// Docs: POST /api/projects/:id/query/ com { query: { kind: "HogQLQuery", query } }

const TEMPO_LIMITE_MS = 20_000;

export class ErroPostHog extends Error {
  constructor(
    mensagem: string,
    readonly status?: number,
  ) {
    super(mensagem);
  }
}

function regiao() {
  return process.env.NEXT_PUBLIC_POSTHOG_REGIAO === "eu" ? "eu" : "us";
}

/** Endereço da interface do PostHog (para links no painel). */
export function urlPostHog(caminho = ""): string | null {
  const projeto = process.env.POSTHOG_PROJECT_ID;
  if (!projeto) return null;
  return `https://${regiao()}.posthog.com/project/${projeto}${caminho}`;
}

export function posthogConfigurado(): boolean {
  return Boolean(process.env.POSTHOG_API_KEY_PESSOAL && process.env.POSTHOG_PROJECT_ID);
}

/** Roda uma consulta HogQL e devolve as linhas como objetos {coluna: valor}. */
export async function hogql(consulta: string): Promise<Record<string, unknown>[]> {
  const chave = process.env.POSTHOG_API_KEY_PESSOAL;
  const projeto = process.env.POSTHOG_PROJECT_ID;
  if (!chave || !projeto) throw new ErroPostHog("PostHog não configurado no servidor.");

  let resposta: Response;
  try {
    resposta = await fetch(`https://${regiao()}.posthog.com/api/projects/${projeto}/query/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query: consulta } }),
      cache: "no-store",
      signal: AbortSignal.timeout(TEMPO_LIMITE_MS),
    });
  } catch (error) {
    throw new ErroPostHog(`Sem resposta do PostHog (${(error as Error).name}).`);
  }

  const corpo = (await resposta.json().catch(() => null)) as {
    columns?: string[];
    results?: unknown[][];
    detail?: string;
  } | null;

  if (!resposta.ok) {
    const detalhe = corpo?.detail ?? "";
    if (resposta.status === 401) throw new ErroPostHog("Chave pessoal do PostHog inválida.", 401);
    if (resposta.status === 403)
      throw new ErroPostHog(`A chave pessoal não tem permissão (${detalhe || "query:read"}).`, 403);
    if (resposta.status === 429) throw new ErroPostHog("Limite de consultas do PostHog atingido; tente mais tarde.", 429);
    throw new ErroPostHog(`PostHog respondeu ${resposta.status}. ${detalhe}`.trim(), resposta.status);
  }

  const colunas = corpo?.columns ?? [];
  return (corpo?.results ?? []).map((linha) =>
    Object.fromEntries(colunas.map((c, i) => [c, linha[i]])),
  );
}
