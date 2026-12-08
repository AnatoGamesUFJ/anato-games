// src/lib/leaderboard.ts
//
// Consultas do ranking. Código de SERVIDOR (usa o pool do mysql2).
// Usa só progresso_jogo + pessoa: nenhuma tabela nova.
//
// Dois períodos:
//   - hoje: quem CONCLUIU (venceu_diario = 1) o desafio de `dia`. Como
//     progresso_jogo guarda a última data jogada, `ultima_data_jogada = dia`
//     já restringe ao dia atual — no dia seguinte o ranking começa vazio.
//   - todos os tempos: o recorde de cada pessoa (maior_pontuacao e
//     melhor_tempo_milisegundos, que só melhoram).
// E dois recortes: um jogo, ou geral (soma por pessoa em todos os jogos).
//
// As consultas devolvem TODAS as linhas classificadas (sem LIMIT): a posição
// de quem está logado precisa ser exata mesmo fora do top. Quem corta a lista
// para exibição é a action (ver recortarRanking em games/daily/ranking.ts).

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";
import { GAMES_META } from "@/games/meta";
import {
  classificar,
  primeiroNome,
  type EntradaClassificada,
} from "@/games/daily/ranking";

export const LIMITE_LEADERBOARD = 50;

export type PeriodoRanking = "hoje" | "sempre";

interface LinhaRanking extends RowDataPacket {
  pessoa_id: string;
  nome: string;
  // SUM() volta como DECIMAL, que o mysql2 entrega como string
  pontuacao: string | number | null;
  tempo: string | number | null;
  jogos?: number;
}

// Só os jogos cadastrados entram (linhas de slugs antigos ficam de fora).
const SLUGS = GAMES_META.map((g) => g.slug);
const IN_SLUGS = SLUGS.map(() => "?").join(", ");

// Ordenar no SQL é só para a resposta já vir na ordem; quem decide posição e
// empate é classificar().
const ORDEM = "ORDER BY pontuacao DESC, tempo IS NULL, tempo ASC, p.nome ASC";

const SQL_JOGO_HOJE = `
  SELECT pj.pessoa_id, p.nome,
         pj.pontuacao_diaria AS pontuacao,
         pj.tempo_diario_milisegundos AS tempo
    FROM progresso_jogo pj
    JOIN pessoa p ON p.id = pj.pessoa_id
   WHERE pj.jogo = ?
     AND pj.ultima_data_jogada = ?
     AND pj.venceu_diario = 1
   ${ORDEM}`;

const SQL_GERAL_HOJE = `
  SELECT pj.pessoa_id, p.nome,
         SUM(pj.pontuacao_diaria) AS pontuacao,
         SUM(pj.tempo_diario_milisegundos) AS tempo,
         COUNT(*) AS jogos
    FROM progresso_jogo pj
    JOIN pessoa p ON p.id = pj.pessoa_id
   WHERE pj.ultima_data_jogada = ?
     AND pj.venceu_diario = 1
     AND pj.jogo IN (${IN_SLUGS})
   GROUP BY pj.pessoa_id, p.nome
   ${ORDEM}`;

const SQL_JOGO_SEMPRE = `
  SELECT pj.pessoa_id, p.nome,
         pj.maior_pontuacao AS pontuacao,
         pj.melhor_tempo_milisegundos AS tempo
    FROM progresso_jogo pj
    JOIN pessoa p ON p.id = pj.pessoa_id
   WHERE pj.jogo = ?
     AND pj.maior_pontuacao > 0
   ${ORDEM}`;

const SQL_GERAL_SEMPRE = `
  SELECT pj.pessoa_id, p.nome,
         SUM(pj.maior_pontuacao) AS pontuacao,
         SUM(pj.melhor_tempo_milisegundos) AS tempo,
         COUNT(*) AS jogos
    FROM progresso_jogo pj
    JOIN pessoa p ON p.id = pj.pessoa_id
   WHERE pj.maior_pontuacao > 0
     AND pj.jogo IN (${IN_SLUGS})
   GROUP BY pj.pessoa_id, p.nome
   ${ORDEM}`;

async function consultar(
  sql: string,
  parametros: string[],
): Promise<EntradaClassificada[]> {
  const [linhas] = await getDb().execute<LinhaRanking[]>(sql, parametros);
  return classificar(
    linhas.map((l) => ({
      pessoaId: l.pessoa_id,
      // Reduzido no servidor: o nome completo nunca chega ao navegador.
      nome: primeiroNome(l.nome),
      pontuacao: Number(l.pontuacao ?? 0),
      tempoMilissegundos: l.tempo === null ? null : Number(l.tempo),
      ...(l.jogos !== undefined && { jogos: Number(l.jogos) }),
    })),
  );
}

/**
 * Ranking completo e classificado de um jogo (`jogo` = slug) ou de todos
 * somados (`jogo` = null), no período pedido. `dia` só é usado em "hoje".
 */
export function obterRanking(
  jogo: string | null,
  periodo: PeriodoRanking,
  dia: string,
): Promise<EntradaClassificada[]> {
  if (periodo === "hoje") {
    return jogo === null
      ? consultar(SQL_GERAL_HOJE, [dia, ...SLUGS])
      : consultar(SQL_JOGO_HOJE, [jogo, dia]);
  }
  return jogo === null
    ? consultar(SQL_GERAL_SEMPRE, SLUGS)
    : consultar(SQL_JOGO_SEMPRE, [jogo]);
}
