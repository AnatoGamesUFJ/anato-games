// src/lib/metricas/consultas.ts
//
// Consultas agregadas do painel /admin e da exportação CSV. Código de
// SERVIDOR; só deve ser chamado depois de adminAtual()/exigirAdmin().
//
// Horários estão em UTC no banco; "dia" é convertido para o horário de
// Brasília (-03:00, sem horário de verão desde 2019).

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";
import { isGameSlug } from "@/games/meta";
import { isModoJogo } from "@/games/modes";
import { isVinculo } from "@/lib/vinculo";

export const AMBIENTES = ["production", "preview", "local"] as const;
export const PERIODOS_DIAS = [7, 30, 90, 0] as const; // 0 = tudo

export interface Filtro {
  ambiente: string;
  dias: number;
  modo: string | null;
  jogo: string | null;
  /** valor do enum, "sem" (não informado/anônimo) ou null (todos) */
  vinculo: string | null;
}

type Params = Record<string, string | string[] | undefined>;

const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** Lê os filtros da URL, descartando qualquer valor fora das listas. */
export function lerFiltro(params: Params): Filtro {
  const ambiente = um(params.ambiente);
  const dias = Number(um(params.dias));
  const modo = um(params.modo);
  const jogo = um(params.jogo);
  const vinculo = um(params.vinculo);
  return {
    ambiente: (AMBIENTES as readonly string[]).includes(ambiente ?? "") ? ambiente! : "production",
    dias: (PERIODOS_DIAS as readonly number[]).includes(dias) ? dias : 30,
    modo: modo && isModoJogo(modo) ? modo : null,
    jogo: jogo && isGameSlug(jogo) ? jogo : null,
    vinculo: vinculo === "sem" || isVinculo(vinculo) ? vinculo! : null,
  };
}

function where(f: Filtro): { sql: string; params: (string | number)[] } {
  const conds = ["p.ambiente = ?"];
  const params: (string | number)[] = [f.ambiente];
  if (f.dias > 0) {
    conds.push("p.iniciou_em >= UTC_TIMESTAMP() - INTERVAL ? DAY");
    params.push(f.dias);
  }
  if (f.modo) {
    conds.push("p.modo = ?");
    params.push(f.modo);
  }
  if (f.jogo) {
    conds.push("p.jogo = ?");
    params.push(f.jogo);
  }
  if (f.vinculo === "sem") conds.push("p.vinculo IS NULL");
  else if (f.vinculo) {
    conds.push("p.vinculo = ?");
    params.push(f.vinculo);
  }
  return { sql: `WHERE ${conds.join(" AND ")}`, params };
}

// AVG/SUM voltam como DECIMAL (string no mysql2)
const n = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

async function consultar(sql: string, params: (string | number)[] = []) {
  const [linhas] = await getDb().query<RowDataPacket[]>(sql, params);
  return linhas;
}

const DIA_BRASILIA = "DATE(CONVERT_TZ(p.iniciou_em, '+00:00', '-03:00'))";
// Partida sem fim registrado também conta como abandono (aba fechada sem
// o navegador conseguir avisar, ou ainda em andamento)
const ABANDONO = "(p.abandonou = 1 OR p.terminou_em IS NULL)";
const CONCLUIDA = "(p.terminou_em IS NOT NULL AND p.abandonou = 0)";

export async function cadastrosPorVinculo() {
  const linhas = await consultar(
    "SELECT vinculo, COUNT(*) AS total FROM pessoa GROUP BY vinculo ORDER BY total DESC",
  );
  return linhas.map((l) => ({ vinculo: l.vinculo as string | null, total: Number(l.total) }));
}

export async function estudantesPorCursoPeriodo() {
  const linhas = await consultar(
    `SELECT curso, periodo, COUNT(*) AS total FROM pessoa
      WHERE vinculo = 'discente'
      GROUP BY curso, periodo
      ORDER BY curso IS NULL, curso, periodo IS NULL, periodo`,
  );
  return linhas.map((l) => ({
    curso: l.curso as string | null,
    periodo: l.periodo as number | null,
    total: Number(l.total),
  }));
}

export async function resumoGeral(f: Filtro) {
  const w = where(f);
  const [l] = await consultar(
    `SELECT COUNT(*) AS partidas,
            COUNT(DISTINCT p.participante) AS participantes,
            COUNT(DISTINCT p.sessao_id) AS sessoes,
            SUM(${CONCLUIDA}) AS concluidas,
            SUM(${ABANDONO}) AS abandonadas,
            SUM(p.venceu = 1) AS vitorias
       FROM partida p ${w.sql}`,
    w.params,
  );
  return {
    partidas: Number(l?.partidas ?? 0),
    participantes: Number(l?.participantes ?? 0),
    sessoes: Number(l?.sessoes ?? 0),
    concluidas: n(l?.concluidas) ?? 0,
    abandonadas: n(l?.abandonadas) ?? 0,
    vitorias: n(l?.vitorias) ?? 0,
  };
}

export async function usoPorDia(f: Filtro) {
  const w = where(f);
  const linhas = await consultar(
    // O dia é calculado numa subconsulta: o TiDB (only_full_group_by) não
    // aceita GROUP BY pelo apelido de uma expressão na mesma consulta.
    `SELECT d.dia,
            COUNT(*) AS partidas,
            COUNT(DISTINCT d.participante) AS participantes,
            COUNT(DISTINCT d.sessao_id) AS sessoes,
            SUM(d.modo = 'diario') AS diario,
            SUM(d.modo = 'treino') AS treino
       FROM (SELECT DATE_FORMAT(${DIA_BRASILIA}, '%Y-%m-%d') AS dia,
                    p.participante, p.sessao_id, p.modo
               FROM partida p ${w.sql}) AS d
      GROUP BY d.dia ORDER BY d.dia DESC LIMIT 120`,
    w.params,
  );
  return linhas.map((l) => ({
    dia: l.dia as string,
    partidas: Number(l.partidas),
    participantes: Number(l.participantes),
    sessoes: Number(l.sessoes),
    diario: n(l.diario) ?? 0,
    treino: n(l.treino) ?? 0,
  }));
}

/** Agrupa por jogo × modo ou por vínculo × curso × período. */
export async function desempenho(f: Filtro, por: "jogo" | "perfil") {
  const w = where(f);
  const grupo =
    por === "jogo" ? "p.jogo, p.modo" : "p.vinculo, p.curso, p.periodo";
  const linhas = await consultar(
    `SELECT ${grupo},
            COUNT(*) AS partidas,
            COUNT(DISTINCT p.participante) AS participantes,
            SUM(${CONCLUIDA}) AS concluidas,
            SUM(${ABANDONO}) AS abandonadas,
            SUM(p.venceu = 1) AS vitorias,
            AVG(CASE WHEN ${CONCLUIDA} THEN p.duracao_ms END) AS duracao_media,
            AVG(CASE WHEN ${CONCLUIDA} THEN p.tempo_jogo_ms END) AS tempo_jogo_medio,
            AVG(CASE WHEN ${CONCLUIDA} THEN p.pontuacao END) AS pontuacao_media
       FROM partida p ${w.sql}
      GROUP BY ${grupo}
      ORDER BY partidas DESC`,
    w.params,
  );
  return linhas.map((l) => ({
    jogo: (l.jogo as string | undefined) ?? null,
    modo: (l.modo as string | undefined) ?? null,
    vinculo: (l.vinculo as string | null | undefined) ?? null,
    curso: (l.curso as string | null | undefined) ?? null,
    periodo: (l.periodo as number | null | undefined) ?? null,
    partidas: Number(l.partidas),
    participantes: Number(l.participantes),
    concluidas: n(l.concluidas) ?? 0,
    abandonadas: n(l.abandonadas) ?? 0,
    vitorias: n(l.vitorias) ?? 0,
    duracaoMedia: n(l.duracao_media),
    tempoJogoMedio: n(l.tempo_jogo_medio),
    pontuacaoMedia: n(l.pontuacao_media),
  }));
}

/** Termos ordenados do mais difícil (menor taxa de acerto) para o mais fácil. */
export async function desempenhoPorTermo(f: Filtro, limite = 30) {
  const w = where(f);
  const linhas = await consultar(
    `SELECT pt.termo_id,
            COUNT(*) AS vezes,
            AVG(pt.acertou) AS taxa_acerto,
            AVG(pt.erros) AS erros_medios,
            AVG(CASE WHEN pt.acertou = 1 THEN pt.tempo_ms END) AS tempo_medio
       FROM partida_termo pt
       JOIN partida p ON p.id = pt.partida_id
       ${w.sql}
      GROUP BY pt.termo_id
      ORDER BY taxa_acerto ASC, erros_medios DESC, vezes DESC
      LIMIT ?`,
    [...w.params, limite],
  );
  return linhas.map((l) => ({
    termoId: l.termo_id as string,
    vezes: Number(l.vezes),
    taxaAcerto: n(l.taxa_acerto) ?? 0,
    errosMedios: n(l.erros_medios) ?? 0,
    tempoMedio: n(l.tempo_medio),
  }));
}

// ---- Exportação (linhas cruas, já sem dados pessoais) ----------------------

const DATA_UTC = (col: string) => `DATE_FORMAT(${col}, '%Y-%m-%d %H:%i:%s')`;

export async function exportarPartidas(ambiente: string) {
  return consultar(
    `SELECT p.id AS partida_id, p.participante, p.sessao_id, p.jogo, p.modo,
            DATE_FORMAT(p.dia, '%Y-%m-%d') AS dia_desafio,
            p.vinculo, p.curso, p.periodo, p.dispositivo,
            ${DATA_UTC("p.iniciou_em")} AS iniciou_em_utc,
            ${DATA_UTC("p.terminou_em")} AS terminou_em_utc,
            p.duracao_ms, p.tempo_jogo_ms, p.pontuacao, p.venceu, p.abandonou,
            p.detalhes
       FROM partida p WHERE p.ambiente = ?
      ORDER BY p.iniciou_em`,
    [ambiente],
  );
}

export async function exportarTermos(ambiente: string) {
  return consultar(
    `SELECT pt.partida_id, p.participante, p.jogo, p.modo,
            DATE_FORMAT(p.dia, '%Y-%m-%d') AS dia_desafio,
            p.vinculo, p.curso, p.periodo,
            pt.termo_id, pt.acertou, pt.erros, pt.tempo_ms
       FROM partida_termo pt
       JOIN partida p ON p.id = pt.partida_id
      WHERE p.ambiente = ?
      ORDER BY p.iniciou_em, pt.termo_id`,
    [ambiente],
  );
}

/** Cadastros SEM nome/e-mail: só o id (para virar pseudônimo) e o vínculo. */
export async function exportarCadastros() {
  return consultar(
    `SELECT id, vinculo, curso, periodo,
            ${DATA_UTC("criado_em")} AS criado_em,
            ${DATA_UTC("vinculo_informado_em")} AS vinculo_informado_em
       FROM pessoa ORDER BY criado_em`,
  );
}
