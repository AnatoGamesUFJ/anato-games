// src/lib/metricas/evento.ts
//
// Formato dos eventos de partida que o navegador envia para /api/metricas e
// a validação deles. Código puro (usado no cliente para tipar e no servidor
// para validar). Tudo que vem do navegador é tratado como não confiável:
// quem é a pessoa, o dia do desafio e os horários são definidos no servidor.

import { isGameSlug, type GameSlug } from "@/games/meta";
import { isModoJogo, type ModoJogo } from "@/games/modes";

export const DISPOSITIVOS = ["celular", "tablet", "computador"] as const;
export type Dispositivo = (typeof DISPOSITIVOS)[number];

/** Limites para descartar lixo (e não estourar as colunas). */
export const LIMITES = {
  termos: 60,
  erros: 1000,
  tempoMs: 6 * 60 * 60 * 1000, // 6 h
  pontuacao: 1_000_000,
  detalhesChaves: 10,
  detalhesTexto: 50,
} as const;

export interface EventoInicio {
  acao: "inicio";
  id: string;
  sessaoId: string;
  jogo: GameSlug;
  modo: ModoJogo;
  dispositivo: Dispositivo | null;
}

export interface TermoDaPartida {
  id: string;
  acertou: boolean;
  erros: number;
  tempoMs: number | null;
}

export type Detalhes = Record<string, number | string | boolean>;

export interface EventoFim {
  acao: "fim" | "abandono";
  id: string;
  sessaoId: string;
  tempoJogoMs: number | null;
  pontuacao: number | null;
  venceu: boolean | null;
  detalhes: Detalhes | null;
  termos: TermoDaPartida[];
}

export type EventoPartida = EventoInicio | EventoFim;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TERMO_ID = /^[a-z0-9-]{1,100}$/;

function inteiroEntre(v: unknown, min: number, max: number): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
}

function opcional<T>(v: unknown, ok: (v: unknown) => v is T): T | null | undefined {
  if (v === null || v === undefined) return null;
  return ok(v) ? v : undefined; // undefined = inválido
}

function validarDetalhes(v: unknown): Detalhes | null | undefined {
  if (v === null || v === undefined) return null;
  if (typeof v !== "object" || Array.isArray(v)) return undefined;
  const entradas = Object.entries(v as Record<string, unknown>);
  if (entradas.length > LIMITES.detalhesChaves) return undefined;
  const saida: Detalhes = {};
  for (const [chave, valor] of entradas) {
    if (!/^[a-zA-Z]{1,30}$/.test(chave)) return undefined;
    if (typeof valor === "boolean") saida[chave] = valor;
    else if (typeof valor === "number" && Number.isFinite(valor)) saida[chave] = valor;
    else if (typeof valor === "string" && valor.length <= LIMITES.detalhesTexto) saida[chave] = valor;
    else return undefined;
  }
  return saida;
}

function validarTermos(
  v: unknown,
  termoExiste: (id: string) => boolean,
): TermoDaPartida[] | undefined {
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v) || v.length > LIMITES.termos) return undefined;
  const vistos = new Set<string>();
  const saida: TermoDaPartida[] = [];
  for (const item of v) {
    if (!item || typeof item !== "object") return undefined;
    const { id, acertou, erros, tempoMs } = item as Record<string, unknown>;
    if (typeof id !== "string" || !TERMO_ID.test(id) || !termoExiste(id)) return undefined;
    if (typeof acertou !== "boolean" || !inteiroEntre(erros, 0, LIMITES.erros)) return undefined;
    const tempo = opcional(tempoMs, (t): t is number => inteiroEntre(t, 0, LIMITES.tempoMs));
    if (tempo === undefined) return undefined;
    if (vistos.has(id)) continue;
    vistos.add(id);
    saida.push({ id, acertou, erros, tempoMs: tempo });
  }
  return saida;
}

/** Devolve o evento normalizado, ou null se algo estiver fora do formato. */
export function validarEvento(
  entrada: unknown,
  termoExiste: (id: string) => boolean,
): EventoPartida | null {
  if (!entrada || typeof entrada !== "object") return null;
  const e = entrada as Record<string, unknown>;
  if (typeof e.id !== "string" || !UUID.test(e.id)) return null;
  if (typeof e.sessaoId !== "string" || !UUID.test(e.sessaoId)) return null;

  if (e.acao === "inicio") {
    if (typeof e.jogo !== "string" || !isGameSlug(e.jogo)) return null;
    if (typeof e.modo !== "string" || !isModoJogo(e.modo)) return null;
    const dispositivo = opcional(e.dispositivo, (d): d is Dispositivo =>
      (DISPOSITIVOS as readonly unknown[]).includes(d),
    );
    if (dispositivo === undefined) return null;
    return { acao: "inicio", id: e.id, sessaoId: e.sessaoId, jogo: e.jogo, modo: e.modo, dispositivo };
  }

  if (e.acao === "fim" || e.acao === "abandono") {
    const tempoJogoMs = opcional(e.tempoJogoMs, (t): t is number => inteiroEntre(t, 0, LIMITES.tempoMs));
    const pontuacao = opcional(e.pontuacao, (p): p is number =>
      inteiroEntre(p, -LIMITES.pontuacao, LIMITES.pontuacao),
    );
    const venceu = opcional(e.venceu, (v): v is boolean => typeof v === "boolean");
    const detalhes = validarDetalhes(e.detalhes);
    const termos = validarTermos(e.termos, termoExiste);
    if (
      tempoJogoMs === undefined ||
      pontuacao === undefined ||
      venceu === undefined ||
      detalhes === undefined ||
      termos === undefined
    )
      return null;
    return { acao: e.acao, id: e.id, sessaoId: e.sessaoId, tempoJogoMs, pontuacao, venceu, detalhes, termos };
  }

  return null;
}
