// src/lib/progresso.ts
//
// Acesso ao banco para o progresso dos desafios diários (tabela
// progresso_jogo). Código de SERVIDOR: usado por Server Components e pela
// Server Action em src/actions/progresso.ts. O treino nunca passa por aqui.
//
// progresso_jogo guarda uma linha por (pessoa_id, jogo), com o nome do
// minigame (slug) na coluna `jogo`:
//   ultima_data_jogada  último dia (YYYY-MM-DD) em que concluiu o desafio
//   pontuacao_diaria    pontuação da última partida diária
//   maior_pontuacao     recorde (só melhora)
//   melhor_tempo_milisegundos  melhor tempo em vitória (só melhora)
//   ofensiva_atual / maior_ofensiva  dias seguidos concluindo o desafio

import type { RowDataPacket } from "mysql2/promise";
import { getDb } from "@/lib/db";
import {
  calcularProgresso,
  ofensivaEfetiva,
  type ProgressoAnterior,
  type ProgressoNovo,
  type ResultadoDaPartida,
} from "@/games/daily/ofensiva";

interface LinhaProgresso extends RowDataPacket {
  ultima_data: string;
  maior_pontuacao: number;
  melhor_tempo_milisegundos: number | null;
  tempo_diario_milisegundos: number | null;
  venceu_diario: number | null;
  estado_diario: unknown;
  pontuacao_diaria: number | null;
  ofensiva_atual: number | null;
  maior_ofensiva: number | null;
}

// DATE_FORMAT devolve a data como texto "YYYY-MM-DD", evitando que o driver
// converta o DATE para um Date do JavaScript (e o fuso o desloque um dia).
export const SQL_SELECT_PROGRESSO = `
  SELECT DATE_FORMAT(ultima_data_jogada, '%Y-%m-%d') AS ultima_data,
         maior_pontuacao, melhor_tempo_milisegundos,
         tempo_diario_milisegundos, pontuacao_diaria,
         ofensiva_atual, maior_ofensiva, venceu_diario, estado_diario
    FROM progresso_jogo
   WHERE pessoa_id = ? AND jogo = ?`;

export const SQL_UPSERT_PROGRESSO = `
  INSERT INTO progresso_jogo
    (pessoa_id, jogo, ultima_data_jogada, maior_pontuacao,
     melhor_tempo_milisegundos, pontuacao_diaria, ofensiva_atual,
     maior_ofensiva, tempo_diario_milisegundos, venceu_diario, estado_diario)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
    ultima_data_jogada    = VALUES(ultima_data_jogada),
    maior_pontuacao       = VALUES(maior_pontuacao),
    melhor_tempo_milisegundos = VALUES(melhor_tempo_milisegundos),
    pontuacao_diaria      = VALUES(pontuacao_diaria),
    ofensiva_atual        = VALUES(ofensiva_atual),
    maior_ofensiva        = VALUES(maior_ofensiva),
    tempo_diario_milisegundos = VALUES(tempo_diario_milisegundos),
    venceu_diario         = VALUES(venceu_diario),
    estado_diario        = VALUES(estado_diario)`;

function linhaParaAnterior(linha: LinhaProgresso): ProgressoAnterior {
  return {
    ultimaData: linha.ultima_data,
    maiorPontuacao: linha.maior_pontuacao ?? 0,
    melhorTempoMilissegundos: linha.melhor_tempo_milisegundos,
    ofensivaAtual: linha.ofensiva_atual ?? 0,
    maiorOfensiva: linha.maior_ofensiva ?? 0,
  };
}

/** O que a tela do jogo precisa saber sobre o desafio de hoje. */
export interface ResumoDiario {
  jogouHoje: boolean;
  /** Pontuação do desafio de hoje (null se ainda não jogou) */
  pontuacaoDiaria: number | null;
  /** Ofensiva em vigor hoje (0 se a sequência já foi quebrada) */
  ofensivaAtual: number;
  maiorOfensiva: number;
  maiorPontuacao: number;
  melhorTempoMilissegundos: number | null;
  tempoDiarioMilissegundos: number | null;
  venceuDiario: boolean | null;
  estadoDiario: unknown;
}

export async function obterResumoDiario(
  pessoaId: string,
  jogo: string,
  hoje: string,
): Promise<ResumoDiario> {
  const [linhas] = await getDb().execute<LinhaProgresso[]>(SQL_SELECT_PROGRESSO, [
    pessoaId,
    jogo,
  ]);
  const linha = linhas[0];

  if (!linha) {
    return {
      jogouHoje: false,
      pontuacaoDiaria: null,
      ofensivaAtual: 0,
      maiorOfensiva: 0,
      maiorPontuacao: 0,
      melhorTempoMilissegundos: null,
      tempoDiarioMilissegundos: null,
      venceuDiario: null,
      estadoDiario: null,
    };
  }

  const jogouHoje = linha.ultima_data === hoje;
  return {
    jogouHoje,
    pontuacaoDiaria: jogouHoje ? (linha.pontuacao_diaria ?? 0) : null,
    ofensivaAtual: ofensivaEfetiva(
      linha.ultima_data,
      linha.ofensiva_atual ?? 0,
      hoje,
    ),
    maiorOfensiva: linha.maior_ofensiva ?? 0,
    maiorPontuacao: linha.maior_pontuacao ?? 0,
    melhorTempoMilissegundos: linha.melhor_tempo_milisegundos,
    tempoDiarioMilissegundos: jogouHoje
      ? linha.tempo_diario_milisegundos
      : null,
    venceuDiario: jogouHoje ? linha.venceu_diario === 1 : null,
    estadoDiario: jogouHoje ? linha.estado_diario : null,
  };
}

export type RegistroDiario =
  | { status: "salvo"; progresso: ProgressoNovo }
  | { status: "ja-jogou" };

/**
 * Registra a conclusão do desafio de `hoje`. Uma transação com
 * SELECT ... FOR UPDATE garante que dois envios simultâneos não contem duas
 * vezes: o segundo espera o primeiro e então vê que o dia já foi jogado.
 */
export async function registrarDesafioDiario(
  pessoaId: string,
  jogo: string,
  hoje: string,
  resultado: ResultadoDaPartida,
): Promise<RegistroDiario> {
  const conn = await getDb().getConnection();
  try {
    await conn.beginTransaction();

    const [linhas] = await conn.execute<LinhaProgresso[]>(
      `${SQL_SELECT_PROGRESSO} FOR UPDATE`,
      [pessoaId, jogo],
    );
    const anterior = linhas[0] ? linhaParaAnterior(linhas[0]) : null;

    const novo = calcularProgresso(anterior, hoje, resultado);
    if (!novo) {
      await conn.rollback();
      return { status: "ja-jogou" };
    }

    await conn.execute(SQL_UPSERT_PROGRESSO, [
      pessoaId,
      jogo,
      novo.ultimaData,
      novo.maiorPontuacao,
      novo.melhorTempoMilissegundos,
      novo.pontuacaoDiaria,
      novo.ofensivaAtual,
      novo.maiorOfensiva,
      novo.tempoDiarioMilissegundos,
      novo.venceuDiario ? 1 : 0,
      novo.estadoDiario ? JSON.stringify(novo.estadoDiario) : null,
    ]);

    await conn.commit();
    return { status: "salvo", progresso: novo };
  } catch (erro) {
    await conn.rollback();
    throw erro;
  } finally {
    conn.release();
  }
}
