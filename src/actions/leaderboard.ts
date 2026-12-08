"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { diaEmSaoPaulo } from "@/games/daily/dia";
import { isGameSlug } from "@/games/meta";
import {
  recortarRanking,
  type RecorteRanking,
} from "@/games/daily/ranking";
import {
  LIMITE_LEADERBOARD,
  obterRanking,
  type PeriodoRanking,
} from "@/lib/leaderboard";
import { ID_EXEMPLO_LOGADO, rankingDeExemplo } from "@/lib/leaderboard-mock";
import { MODO_DEV } from "@/utils/modo-dev";

/** Filtro do ranking que soma todos os jogos (em vez de um slug). */
const GERAL = "geral";

export type ResultadoLeaderboard =
  | (RecorteRanking & {
      status: "ok";
      dia: string;
      /** Se há alguém logado (para mostrar "Sua posição") */
      logado: boolean;
      /** true quando os dados são de exemplo (modo dev) */
      exemplo: boolean;
    })
  | { status: "erro"; mensagem: string };

async function pessoaLogada(): Promise<string | null> {
  try {
    const session = await getServerSession(authOptions);
    return session?.user?.id ?? null;
  } catch {
    // Sem NextAuth configurado (ex.: local sem .env): ninguém logado
    return null;
  }
}

/**
 * Ranking de um jogo, ou de todos somados com `jogo = "geral"`, em um
 * período: "hoje" (dia atual em São Paulo, decidido no servidor) ou "sempre"
 * (recordes). Devolve as primeiras posições e a de quem está logado.
 * No modo dev, devolve dados de exemplo sem consultar o banco.
 */
export async function obterLeaderboard(
  jogo: string,
  periodo: PeriodoRanking = "hoje",
): Promise<ResultadoLeaderboard> {
  const geral = jogo === GERAL;
  if (!geral && !isGameSlug(jogo))
    return { status: "erro", mensagem: "Jogo inválido." };
  if (periodo !== "hoje" && periodo !== "sempre")
    return { status: "erro", mensagem: "Período inválido." };
  const dia = diaEmSaoPaulo();
  const slug = geral ? null : jogo;

  if (MODO_DEV) {
    const todas = rankingDeExemplo(slug, periodo, dia);
    return {
      status: "ok",
      dia,
      logado: true,
      exemplo: true,
      ...recortarRanking(todas, ID_EXEMPLO_LOGADO, LIMITE_LEADERBOARD),
    };
  }

  try {
    const [todas, pessoaId] = await Promise.all([
      obterRanking(slug, periodo, dia),
      pessoaLogada(),
    ]);
    return {
      status: "ok",
      dia,
      logado: pessoaId !== null,
      exemplo: false,
      ...recortarRanking(todas, pessoaId, LIMITE_LEADERBOARD),
    };
  } catch (error) {
    console.error("Erro ao carregar leaderboard:", error);
    return { status: "erro", mensagem: "Não foi possível carregar o ranking." };
  }
}
