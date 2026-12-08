// src/lib/posthog/consultas.ts
//
// Números do PostHog para a aba "Uso do site" do /admin. Código de SERVIDOR;
// só chamar depois de exigirAdmin().
//
// Os filtros só aceitam valores de listas fechadas (ver lerFiltroUso), então
// podem entrar direto no texto do HogQL sem risco de injeção.
//
// O PostHog limita consultas por hora: os resultados ficam em cache na
// memória do servidor por CACHE_MS (cada instância da Vercel tem o seu).

import { isVinculo } from "@/lib/vinculo";
import { hogql, ErroPostHog } from "./api";

export const AMBIENTES_USO = ["production", "preview", "local"] as const;
export const DIAS_USO = [7, 30, 90] as const;
const CACHE_MS = 10 * 60 * 1000;

export interface FiltroUso {
  ambiente: string;
  dias: number;
  /** valor do enum, "sem" (anônimo/sem vínculo) ou null (todos) */
  vinculo: string | null;
}

type Params = Record<string, string | string[] | undefined>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function lerFiltroUso(params: Params): FiltroUso {
  const ambiente = um(params.ambiente) ?? "";
  const dias = Number(um(params.dias));
  const vinculo = um(params.vinculo);
  return {
    ambiente: (AMBIENTES_USO as readonly string[]).includes(ambiente) ? ambiente : "production",
    dias: (DIAS_USO as readonly number[]).includes(dias) ? dias : 30,
    vinculo: vinculo === "sem" || isVinculo(vinculo) ? vinculo! : null,
  };
}

// ---- Pedaços de HogQL ------------------------------------------------------

const SESSAO = "nullIf(toString(properties.$session_id), '')";
const VINCULO = "nullIf(toString(properties.vinculo), '')";

/** Período + ambiente + vínculo; páginas do próprio /admin ficam de fora. */
function onde(f: FiltroUso): string {
  const conds = [
    `timestamp > now() - INTERVAL ${f.dias} DAY`,
    // Eventos sem `ambiente` (antes do registro existir) contam como local
    `coalesce(toString(properties.ambiente), 'local') = '${f.ambiente}'`,
    `NOT startsWith(coalesce(toString(properties.$pathname), ''), '/admin')`,
  ];
  if (f.vinculo === "sem") conds.push(`${VINCULO} IS NULL`);
  else if (f.vinculo) conds.push(`${VINCULO} = '${f.vinculo}'`);
  return conds.join(" AND ");
}

const n = (v: unknown) => (v === null || v === undefined ? 0 : Number(v));
const nOuNulo = (v: unknown) => (v === null || v === undefined || Number.isNaN(Number(v)) ? null : Number(v));
const s = (v: unknown) => (v === null || v === undefined || v === "" ? null : String(v));

// ---- Consultas -------------------------------------------------------------

async function resumo(f: FiltroUso) {
  const [l] = await hogql(`
    SELECT countIf(event = '$pageview') AS paginas,
           uniq(person_id) AS visitantes,
           uniq(${SESSAO}) AS sessoes,
           countIf(event = '$autocapture') AS cliques,
           countIf(event = '$rageclick') AS frustracao,
           countIf(event = 'partida_iniciada') AS partidas
      FROM events WHERE ${onde(f)}`);
  return {
    paginas: n(l?.paginas),
    visitantes: n(l?.visitantes),
    sessoes: n(l?.sessoes),
    cliques: n(l?.cliques),
    frustracao: n(l?.frustracao),
    partidas: n(l?.partidas),
  };
}

async function sessoes(f: FiltroUso) {
  const [l] = await hogql(`
    SELECT avg(duracao) AS duracao_media,
           quantile(0.5)(duracao) AS duracao_mediana,
           countIf(paginas <= 1 AND NOT jogou) AS so_uma_pagina,
           count() AS total
      FROM (SELECT ${SESSAO} AS s,
                   dateDiff('second', min(timestamp), max(timestamp)) AS duracao,
                   countIf(event = '$pageview') AS paginas,
                   max(event = 'partida_iniciada') AS jogou
              FROM events WHERE ${onde(f)} AND s IS NOT NULL GROUP BY s)`);
  return {
    duracaoMedia: nOuNulo(l?.duracao_media),
    duracaoMediana: nOuNulo(l?.duracao_mediana),
    soUmaPagina: n(l?.so_uma_pagina),
    total: n(l?.total),
  };
}

async function funil(f: FiltroUso) {
  const [l] = await hogql(`
    SELECT count() AS sessoes,
           countIf(logou) AS logadas,
           countIf(iniciou) AS iniciou,
           countIf(terminou) AS terminou,
           countIf(abandonou) AS abandonou
      FROM (SELECT ${SESSAO} AS s,
                   max(properties.logado = true) AS logou,
                   max(event = 'partida_iniciada') AS iniciou,
                   max(event = 'partida_finalizada') AS terminou,
                   max(event = 'partida_abandonada') AS abandonou
              FROM events WHERE ${onde(f)} AND s IS NOT NULL GROUP BY s)`);
  return {
    sessoes: n(l?.sessoes),
    logadas: n(l?.logadas),
    iniciou: n(l?.iniciou),
    terminou: n(l?.terminou),
    abandonou: n(l?.abandonou),
  };
}

async function porDia(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT toString(toDate(toTimeZone(timestamp, 'America/Sao_Paulo'))) AS dia,
           countIf(event = '$pageview') AS paginas,
           uniq(person_id) AS visitantes,
           uniq(${SESSAO}) AS sessoes,
           countIf(event = '$autocapture') AS cliques,
           countIf(event = 'partida_iniciada') AS partidas
      FROM events WHERE ${onde(f)}
     GROUP BY dia ORDER BY dia DESC LIMIT 120`);
  return linhas.map((l) => ({
    dia: String(l.dia),
    paginas: n(l.paginas),
    visitantes: n(l.visitantes),
    sessoes: n(l.sessoes),
    cliques: n(l.cliques),
    partidas: n(l.partidas),
  }));
}

async function paginas(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT toString(properties.$pathname) AS pagina,
           count() AS vistas,
           uniq(${SESSAO}) AS sessoes
      FROM events WHERE ${onde(f)} AND event = '$pageview'
     GROUP BY pagina ORDER BY vistas DESC LIMIT 25`);
  return linhas.map((l) => ({ pagina: s(l.pagina) ?? "?", vistas: n(l.vistas), sessoes: n(l.sessoes) }));
}

/** Origem e aparelho de cada sessão, pela primeira página vista nela. */
async function origemEAparelho(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT origem, aparelho, sistema, navegador, count() AS sessoes
      FROM (SELECT ${SESSAO} AS s,
                   argMin(toString(properties.$referring_domain), timestamp) AS origem,
                   argMin(toString(properties.$device_type), timestamp) AS aparelho,
                   argMin(toString(properties.$os), timestamp) AS sistema,
                   argMin(toString(properties.$browser), timestamp) AS navegador
              FROM events WHERE ${onde(f)} AND event = '$pageview' AND s IS NOT NULL GROUP BY s)
     GROUP BY origem, aparelho, sistema, navegador`);
  const somar = (chave: (l: Record<string, unknown>) => string) => {
    const mapa = new Map<string, number>();
    for (const l of linhas) mapa.set(chave(l), (mapa.get(chave(l)) ?? 0) + n(l.sessoes));
    return [...mapa].map(([rotulo, sessoes]) => ({ rotulo, sessoes })).sort((a, b) => b.sessoes - a.sessoes);
  };
  return {
    origens: somar((l) => (l.origem === "$direct" || !l.origem ? "Direto (link salvo/digitado)" : String(l.origem))),
    aparelhos: somar((l) => `${s(l.aparelho) ?? "?"} · ${s(l.sistema) ?? "?"}`),
    navegadores: somar((l) => s(l.navegador) ?? "?"),
  };
}

async function cliques(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT toString(properties.$pathname) AS pagina,
           coalesce(nullIf(toString(properties.$el_text), ''),
                    nullIf(arrayElement(elements_chain_texts, 1), ''),
                    '(sem texto)') AS alvo,
           countIf(event = '$autocapture') AS cliques,
           countIf(event = '$rageclick') AS frustracao
      FROM events WHERE ${onde(f)} AND event IN ('$autocapture', '$rageclick')
     GROUP BY pagina, alvo ORDER BY cliques DESC, frustracao DESC LIMIT 30`);
  return linhas.map((l) => ({
    pagina: s(l.pagina) ?? "?",
    alvo: String(l.alvo).slice(0, 60),
    cliques: n(l.cliques),
    frustracao: n(l.frustracao),
  }));
}

async function perfil(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT ${VINCULO} AS vinculo,
           nullIf(toString(properties.curso), '') AS curso,
           nullIf(toString(properties.periodo), '') AS periodo,
           uniq(person_id) AS visitantes,
           uniq(${SESSAO}) AS sessoes,
           countIf(event = '$pageview') AS paginas,
           countIf(event = '$autocapture') AS cliques,
           countIf(event = 'partida_iniciada') AS partidas
      FROM events WHERE ${onde(f)}
     GROUP BY vinculo, curso, periodo ORDER BY sessoes DESC LIMIT 50`);
  return linhas.map((l) => ({
    vinculo: s(l.vinculo),
    curso: s(l.curso),
    periodo: s(l.periodo),
    visitantes: n(l.visitantes),
    sessoes: n(l.sessoes),
    paginas: n(l.paginas),
    cliques: n(l.cliques),
    partidas: n(l.partidas),
  }));
}

/** Gravações das sessões que passam no filtro (mais recentes primeiro). */
async function gravacoes(f: FiltroUso) {
  const linhas = await hogql(`
    SELECT session_id,
           toString(toTimeZone(min(min_first_timestamp), 'America/Sao_Paulo')) AS inicio,
           dateDiff('second', min(min_first_timestamp), max(max_last_timestamp)) AS duracao,
           sum(active_milliseconds) AS ativo_ms,
           sum(click_count) AS cliques,
           any(first_url) AS primeira_url
      FROM raw_session_replay_events
     WHERE min_first_timestamp > now() - INTERVAL ${f.dias} DAY
       AND session_id IN (SELECT ${SESSAO} FROM events WHERE ${onde(f)})
     GROUP BY session_id ORDER BY inicio DESC LIMIT 15`);
  return linhas.map((l) => ({
    sessao: String(l.session_id),
    inicio: String(l.inicio).slice(0, 16),
    duracao: nOuNulo(l.duracao),
    ativoMs: nOuNulo(l.ativo_ms),
    cliques: n(l.cliques),
    caminho: (() => {
      try {
        return new URL(String(l.primeira_url)).pathname;
      } catch {
        return s(l.primeira_url) ?? "?";
      }
    })(),
  }));
}

// ---- Montagem do painel ----------------------------------------------------

export type Resultado<T> = { ok: true; dados: T } | { ok: false; erro: string };

async function tentar<T>(fn: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return { ok: true, dados: await fn() };
  } catch (error) {
    if (!(error instanceof ErroPostHog)) console.error("[admin/uso] erro inesperado:", error);
    return { ok: false, erro: error instanceof Error ? error.message : "Erro desconhecido" };
  }
}

/** Roda as tarefas com no máximo `limite` consultas simultâneas. */
async function emLotes<T>(tarefas: (() => Promise<T>)[], limite = 3): Promise<T[]> {
  const saida: T[] = new Array(tarefas.length);
  let proxima = 0;
  await Promise.all(
    Array.from({ length: Math.min(limite, tarefas.length) }, async () => {
      while (proxima < tarefas.length) {
        const i = proxima++;
        saida[i] = await tarefas[i]();
      }
    }),
  );
  return saida;
}

async function montar(f: FiltroUso) {
  const [r, ses, fun, dia, pag, ori, cli, per, gra] = await emLotes<Resultado<unknown>>([
    () => tentar(() => resumo(f)),
    () => tentar(() => sessoes(f)),
    () => tentar(() => funil(f)),
    () => tentar(() => porDia(f)),
    () => tentar(() => paginas(f)),
    () => tentar(() => origemEAparelho(f)),
    () => tentar(() => cliques(f)),
    () => tentar(() => perfil(f)),
    () => tentar(() => gravacoes(f)),
  ]);
  return {
    geradoEm: Date.now(),
    resumo: r as Resultado<Awaited<ReturnType<typeof resumo>>>,
    sessoes: ses as Resultado<Awaited<ReturnType<typeof sessoes>>>,
    funil: fun as Resultado<Awaited<ReturnType<typeof funil>>>,
    porDia: dia as Resultado<Awaited<ReturnType<typeof porDia>>>,
    paginas: pag as Resultado<Awaited<ReturnType<typeof paginas>>>,
    origemEAparelho: ori as Resultado<Awaited<ReturnType<typeof origemEAparelho>>>,
    cliques: cli as Resultado<Awaited<ReturnType<typeof cliques>>>,
    perfil: per as Resultado<Awaited<ReturnType<typeof perfil>>>,
    gravacoes: gra as Resultado<Awaited<ReturnType<typeof gravacoes>>>,
  };
}

export type PainelUso = Awaited<ReturnType<typeof montar>>;

const cache = new Map<string, PainelUso>();

/** Dados da aba, com cache de CACHE_MS. `atualizar` ignora o cache. */
export async function painelUso(f: FiltroUso, atualizar = false): Promise<PainelUso> {
  const chave = JSON.stringify(f);
  const guardado = cache.get(chave);
  if (!atualizar && guardado && Date.now() - guardado.geradoEm < CACHE_MS) return guardado;
  const novo = await montar(f);
  // Não guarda em cache um painel que falhou inteiro (ex.: chave errada)
  if (novo.resumo.ok) cache.set(chave, novo);
  return novo;
}
