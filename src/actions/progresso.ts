"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { registrarDesafioDiario } from "@/lib/progresso";
import { diaEmSaoPaulo } from "@/games/daily/dia";
import { isGameSlug } from "@/games/meta";
import type { ProgressoNovo } from "@/games/daily/ofensiva";
import { obterResumoDiario, type ResumoDiario } from "@/lib/progresso";

export type ResultadoRegistro =
  | { status: "salvo"; progresso: ProgressoNovo }
  | { status: "ja-jogou" }
  | { status: "erro"; mensagem: string };

export async function salvarResultadoDiario(input: {
  jogo: string;
  dia: string;
  pontuacao: number;
  tempoMilissegundos: number;
  venceu: boolean;
  estadoDiario: unknown;
}): Promise<ResultadoRegistro> {
  if (
    !isGameSlug(input.jogo) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(input.dia) ||
    !Number.isInteger(input.pontuacao) ||
    !Number.isInteger(input.tempoMilissegundos) ||
    input.pontuacao < 0 ||
    input.tempoMilissegundos < 0 ||
    typeof input.venceu !== "boolean" ||
    input.estadoDiario === undefined
  ) {
    return { status: "erro", mensagem: "Resultado inválido." };
  }

  if (input.dia !== diaEmSaoPaulo()) {
    return { status: "erro", mensagem: "Esse desafio já expirou." };
  }

  const session = await getServerSession(authOptions);
  const pessoaId = session?.user?.id;
  if (!pessoaId) return { status: "erro", mensagem: "Faça login para salvar." };

  try {
    const resultado = await registrarDesafioDiario(pessoaId, input.jogo, input.dia, {
      pontuacao: input.pontuacao,
      tempoMilissegundos: input.tempoMilissegundos,
      venceu: input.venceu,
      estadoDiario: input.estadoDiario,
    });
    if (resultado.status === "ja-jogou") return resultado;
    return { status: "salvo", progresso: resultado.progresso };
  } catch (error) {
    console.error("Erro ao salvar desafio diário:", error);
    return { status: "erro", mensagem: "Não foi possível salvar o resultado." };
  }
}

export async function obterResumoDiarioAtual(
  jogo: string,
): Promise<ResumoDiario | null> {
  if (!isGameSlug(jogo)) return null;
  const session = await getServerSession(authOptions);
  const pessoaId = session?.user?.id;
  if (!pessoaId) return null;
  return obterResumoDiario(pessoaId, jogo, diaEmSaoPaulo());
}
